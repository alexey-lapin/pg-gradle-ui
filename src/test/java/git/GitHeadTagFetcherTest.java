package git;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;

class GitHeadTagFetcherTest {

    @TempDir
    Path tempDir;

    @Test
    void returnsTagsPointingAtHead() throws IOException {
        GitProcessRunner git = new GitProcessRunner(tempDir);

        git.run(List.of("init"));
        git.run(List.of("config", "user.email", "test@example.com"));
        git.run(List.of("config", "user.name", "Test User"));

        Files.writeString(tempDir.resolve("file.txt"), "one", StandardCharsets.UTF_8);
        git.run(List.of("add", "file.txt"));
        git.run(List.of("commit", "-m", "initial"));
        String firstCommit = git.run(List.of("rev-parse", "HEAD"));

        git.run(List.of("tag", "first-lightweight"));
        git.run(List.of("tag", "-a", "first-annotated", "-m", "annotated"));

        Files.writeString(tempDir.resolve("file.txt"), "two", StandardCharsets.UTF_8);
        git.run(List.of("add", "file.txt"));
        git.run(List.of("commit", "-m", "second"));

        git.run(List.of("tag", "head-lightweight"));
        git.run(List.of("tag", "-a", "head-annotated", "-m", "annotated head"));

        git.run(List.of("tag", "old", firstCommit));

        GitHeadTagFetcher fetcher = new GitHeadTagFetcher(tempDir);
        List<String> tags = fetcher.fetch();

        Set<String> expected = Set.of("head-lightweight", "head-annotated");
        assertEquals(expected, new HashSet<>(tags));
    }

    @Test
    void fetchesHeadTagsFromRemoteWhenNoLocalTags() throws IOException {
        Path bareRemote = tempDir.resolve("remote.git");
        Path publisher = tempDir.resolve("publisher");
        Path consumer = tempDir.resolve("consumer");

        GitProcessRunner gitRoot = new GitProcessRunner(tempDir);
        gitRoot.run(List.of("init", "--bare", bareRemote.toString()));

        Files.createDirectories(publisher);
        GitProcessRunner gitPublisher = new GitProcessRunner(publisher);
        gitPublisher.run(List.of("init"));
        gitPublisher.run(List.of("config", "user.email", "test@example.com"));
        gitPublisher.run(List.of("config", "user.name", "Test User"));

        Files.writeString(publisher.resolve("file.txt"), "one", StandardCharsets.UTF_8);
        gitPublisher.run(List.of("add", "file.txt"));
        gitPublisher.run(List.of("commit", "-m", "initial"));
        gitPublisher.run(List.of("branch", "-M", "main"));
        gitPublisher.run(List.of("remote", "add", "origin", bareRemote.toString()));

        gitPublisher.run(List.of("tag", "head-lightweight"));
        gitPublisher.run(List.of("tag", "-a", "head-annotated", "-m", "annotated head"));

        gitPublisher.run(List.of("push", "--tags", "-u", "origin", "main"));

        gitRoot.run(List.of("clone", "--no-tags", bareRemote.toString(), consumer.toString()));
        GitProcessRunner gitConsumer = new GitProcessRunner(consumer);

        GitHeadTagFetcher fetcher = new GitHeadTagFetcher(consumer, bareRemote.toString());
        List<String> tags = fetcher.fetch();

        Set<String> expected = Set.of("head-lightweight", "head-annotated");
        assertEquals(expected, new HashSet<>(tags));
        Set<String> localTags = gitConsumer.run(List.of("tag", "--points-at", "HEAD"))
                .lines()
                .filter(line -> !line.isBlank())
                .collect(java.util.stream.Collectors.toSet());
        assertEquals(expected, localTags);
    }
}

package com.github.alexeylapin.git;

import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Fetches tags that point at the current HEAD commit by interrogating the git binary.
 */
public final class GitHeadTagFetcher {

    private static final Pattern TAG_LINE = Pattern.compile("^(\\S+)\\s+refs/tags/(.+)$");

    private final GitProcessRunner git;
    private final String tagSource;

    /**
     * Creates a fetcher that uses the repository at {@code repositoryRoot} as both the working directory and the tag source.
     */
    public GitHeadTagFetcher(Path repositoryRoot) {
        this(repositoryRoot, repositoryRoot.toString());
    }

    /**
     * Creates a fetcher with an explicit tag source (e.g. remote name or repository path).
     */
    public GitHeadTagFetcher(Path repositoryRoot, String tagSource) {
        this.git = new GitProcessRunner(Objects.requireNonNull(repositoryRoot, "repositoryRoot"));
        this.tagSource = Objects.requireNonNull(tagSource, "tagSource");
    }

    public List<String> fetch() {
        String headCommit = git.run(List.of("rev-parse", "HEAD"));

        List<String> localHeadTags = listLocalTagsPointingAtHead();
        if (!localHeadTags.isEmpty()) {
            return localHeadTags;
        }

        if (hasAnyLocalTags()) {
            return localHeadTags; // requirement: do not fetch when any local tags exist
        }

        List<String> remoteHeadTags = listRemoteTagsPointingAtHead(headCommit);
        fetchTags(remoteHeadTags);
        return remoteHeadTags;
    }

    private List<String> listLocalTagsPointingAtHead() {
        String output = git.run(List.of("tag", "--points-at", "HEAD"));
        if (output.isEmpty()) {
            return List.of();
        }
        return output.lines().filter(line -> !line.isBlank()).toList();
    }

    private boolean hasAnyLocalTags() {
        String output = git.run(List.of("tag", "-l"));
        return !output.isEmpty();
    }

    private List<String> listRemoteTagsPointingAtHead(String headCommit) {
        String lsRemoteOutput = git.run(List.of("ls-remote", "--tags", tagSource));
        Map<String, String> tagsToCommit = parseTags(lsRemoteOutput, headCommit);
        return tagsToCommit.keySet().stream().toList();
    }

    private void fetchTags(List<String> tags) {
        if (tags.isEmpty()) {
            return;
        }
        List<String> arguments = new ArrayList<>(3 + tags.size());
        arguments.add("fetch");
        arguments.add("--no-tags");
        arguments.add(tagSource);
        for (String tag : tags) {
            arguments.add("refs/tags/" + tag + ":refs/tags/" + tag);
        }
        git.run(arguments);
    }

    private static Map<String, String> parseTags(String lsRemoteOutput, String commitFilter) {
        Map<String, String> tagsToCommit = new LinkedHashMap<>();
        if (lsRemoteOutput.isEmpty()) {
            return tagsToCommit;
        }

        for (String line : lsRemoteOutput.split("\n")) {
            if (!line.contains(commitFilter)) {
                continue;
            }

            Matcher matcher = TAG_LINE.matcher(line.trim());
            if (!matcher.matches()) {
                continue;
            }

            String commitHash = matcher.group(1);
            if (!commitFilter.equals(commitHash)) {
                continue;
            }

            String tagName = matcher.group(2);

            boolean peeled = tagName.endsWith("^{}");
            if (peeled) {
                tagName = tagName.substring(0, tagName.length() - 3);
                tagsToCommit.put(tagName, commitHash);
            } else {
                tagsToCommit.putIfAbsent(tagName, commitHash);
            }
        }

        return tagsToCommit;
    }
}

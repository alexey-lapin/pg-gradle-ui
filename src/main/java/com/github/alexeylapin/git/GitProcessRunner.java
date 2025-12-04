package com.github.alexeylapin.git;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

final class GitProcessRunner {

    private final Path workingDirectory;

    GitProcessRunner(Path workingDirectory) {
        this.workingDirectory = Objects.requireNonNull(workingDirectory, "workingDirectory");
    }

    String run(List<String> arguments) {
        Objects.requireNonNull(arguments, "arguments");

        List<String> command = new ArrayList<>(arguments.size() + 1);
        command.add("git");
        command.addAll(arguments);
        String commandText = String.join(" ", command);

        ProcessBuilder builder = new ProcessBuilder(command)
                .directory(workingDirectory.toFile())
                .redirectErrorStream(true);

        Process process = null;
        try {
            process = builder.start();
            try (InputStream input = process.getInputStream()) {
                String output = readAll(input);
                int exitCode = process.waitFor();
                if (exitCode != 0) {
                    throw new GitCommandException(commandText, exitCode, output);
                }
                return output.trim();
            }
        } catch (IOException e) {
            throw new GitCommandException("Failed to start git command: " + commandText, e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new GitCommandException("Interrupted while waiting for git command: " + commandText, e);
        } finally {
            if (process != null) {
                process.destroy();
            }
        }
    }

    private static String readAll(InputStream inputStream) throws IOException {
        return new String(inputStream.readAllBytes(), StandardCharsets.UTF_8);
    }
}

package com.github.alexeylapin.git;

final class GitCommandException extends RuntimeException {

    private final int exitCode;
    private final String output;

    GitCommandException(String message, Throwable cause) {
        super(message, cause);
        this.exitCode = -1;
        this.output = null;
    }

    GitCommandException(String command, int exitCode, String output) {
        super("Command '" + command + "' failed with exit code " + exitCode + "\n" + output);
        this.exitCode = exitCode;
        this.output = output;
    }

    int getExitCode() {
        return exitCode;
    }

    String getOutput() {
        return output;
    }
}

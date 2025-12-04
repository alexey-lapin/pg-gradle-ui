package git;

import org.junit.jupiter.api.Test;

import java.nio.file.Path;

public class RealTest {

    @Test
    void name() {
        new GitHeadTagFetcher(Path.of("/Users/alex/projects/tst"), "origin").fetch();
    }

}

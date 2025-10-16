package com.github.alexeylapin.test;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.resource.ResourceTransformer;
import org.springframework.web.servlet.resource.ResourceTransformerChain;
import org.springframework.web.servlet.resource.TransformedResource;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Set;
import java.util.regex.Pattern;

public class BasePathTransformer implements ResourceTransformer {

    private final String basePath;
    private final String replaceToken;
    private final Set<Pattern> patterns;

    public BasePathTransformer(String basePath, String replaceToken, Set<Pattern> patterns) {
        this.basePath = basePath;
        this.replaceToken = replaceToken;
        this.patterns = patterns;
    }

    @Override
    public Resource transform(HttpServletRequest request,
                              Resource resource,
                              ResourceTransformerChain transformerChain) throws IOException {
        Resource input = transformerChain.transform(request, resource);

        String filename = input.getFilename();
        if (filename == null || patterns.stream().noneMatch(p -> p.matcher(filename).matches())) {
            return input;
        }

        String content = new String(input.getInputStream().readAllBytes(), StandardCharsets.UTF_8);

        if (!content.contains(replaceToken)) {
            return input;
        }

        String path = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path(basePath)
                .build()
                .getPath();

        String transformed = content.replace(replaceToken, path);
        return new TransformedResource(input, transformed.getBytes(StandardCharsets.UTF_8));
    }

}

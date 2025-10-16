package com.github.alexeylapin.test;

import lombok.Setter;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;
import org.springframework.web.servlet.resource.ResourceTransformer;

import java.io.IOException;
import java.util.List;

@Setter
public class DbqAdminWebConfigurer implements WebMvcConfigurer {

    private String basePathUi = "/dbq/admin";

    private String basePathApi = "/api/dbq/admin";

    private String baseResourceLocation = "/static/dbq/admin/";

    private String defaultEntryPoint = baseResourceLocation + "index.html";

    private List<ResourceTransformer> resourceTransformers;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        var registration = registry.addResourceHandler(basePathUi, basePathUi + "/", basePathUi + "/**")
                .addResourceLocations("classpath:" + baseResourceLocation)
                .resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String resourcePath, Resource location) throws IOException {
                        Resource requestedResource = location.createRelative(resourcePath);
                        return requestedResource.exists() && requestedResource.isReadable()
                                ? requestedResource
                                : new ClassPathResource(defaultEntryPoint);
                    }
                });
        if (resourceTransformers != null) {
            resourceTransformers.forEach(registration::addTransformer);
        }
    }

}

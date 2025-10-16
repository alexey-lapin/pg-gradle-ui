package com.github.alexeylapin.test;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;

import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;

@AutoConfiguration
public class DbqAdminAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    public DbqAdminWebConfigurer dbqAdminWebConfigurer() {
        var configurer = new DbqAdminWebConfigurer();
        configurer.setResourceTransformers(List.of(
                new BasePathTransformer(
                        "/dbq/admin",
                        "/@replace-base-path-ui@",
                        Set.of(Pattern.compile(".*\\.(css|html|js)"))
                ),
                new BasePathTransformer(
                        "/api/dbq/admin",
                        "/@replace-base-path-api@",
                        Set.of(Pattern.compile(".*\\.(js)"))
                )
        ));
        return configurer;
    }

}

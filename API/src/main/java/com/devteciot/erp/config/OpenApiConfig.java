package com.devteciot.erp.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "API - ERP",
                version = "1.0.0",
                description = "Documentação da API do sistema ERP.",
                contact = @Contact(
                        name = "Equipe de Desenvolvimento"
                )
        )
)
public class OpenApiConfig {
}
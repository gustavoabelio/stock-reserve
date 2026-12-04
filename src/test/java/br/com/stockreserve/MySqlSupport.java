package br.com.stockreserve;

import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.MySQLContainer;

// Banco descartável e exclusivo dos testes. Nunca usa o banco configurado em .env.
abstract class MySqlSupport {
    static final MySQLContainer<?> MYSQL = new MySQLContainer<>("mysql:8.4")
            .withDatabaseName("stockreserve_test").withUsername("teste").withPassword("teste")
            .withInitScript("db/schema.sql");
    static { MYSQL.start(); }
    @DynamicPropertySource
    static void banco(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", MYSQL::getJdbcUrl);
        registry.add("spring.datasource.username", MYSQL::getUsername);
        registry.add("spring.datasource.password", MYSQL::getPassword);
    }
}

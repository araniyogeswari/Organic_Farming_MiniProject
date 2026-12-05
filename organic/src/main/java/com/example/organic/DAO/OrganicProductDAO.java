
package com.example.organic.DAO;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Component;

import com.example.organic.Model.OrganicProduct;
import com.example.organic.Repository.OrganicProductRepository;

@Component
public class OrganicProductDAO {

    private final OrganicProductRepository repository;

    public OrganicProductDAO(OrganicProductRepository repository) {
        this.repository = repository;
    }

    public OrganicProduct saveProduct(OrganicProduct product) {
        return repository.save(product);
    }

    public List<OrganicProduct> getAllProducts() {
        return repository.findAll();
    }

    public Optional<OrganicProduct> getProductById(Long id) {
        return repository.findById(id);
    }

    public void deleteProduct(Long id) {
        repository.deleteById(id);
    }
}

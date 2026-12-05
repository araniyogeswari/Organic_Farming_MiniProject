
package com.example.organic.Service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.example.organic.DAO.OrganicProductDAO;
import com.example.organic.Model.OrganicProduct;

@Service
public class OrganicProductService {

    private final OrganicProductDAO dao;

    public OrganicProductService(OrganicProductDAO dao) {
        this.dao = dao;
    }

    public OrganicProduct addProduct(OrganicProduct product) {
        return dao.saveProduct(product);
    }

    public List<OrganicProduct> getAllProducts() {
        return dao.getAllProducts();
    }

    public Optional<OrganicProduct> getProductById(Long id) {
        return dao.getProductById(id);
    }

    public OrganicProduct updateProduct(Long id, OrganicProduct product) {

        Optional<OrganicProduct> existing = dao.getProductById(id);

        if (existing.isEmpty()) {
            throw new RuntimeException("Product not found");
        }

        product.setProductId(id);

        return dao.saveProduct(product);
    }

    public void deleteProduct(Long id) {

        Optional<OrganicProduct> existing = dao.getProductById(id);

        if (existing.isEmpty()) {
            throw new RuntimeException("Product not found");
        }

        dao.deleteProduct(id);
    }
}

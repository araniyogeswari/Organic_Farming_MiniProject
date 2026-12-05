
package com.example.organic.Controller;

import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.organic.Model.OrganicProduct;
import com.example.organic.Service.OrganicProductService;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/organic-products")
public class OrganicProductController {

    private final OrganicProductService service;

    public OrganicProductController(OrganicProductService service) {
        this.service = service;
    }

    @PostMapping
    public OrganicProduct addProduct(@RequestBody OrganicProduct product) {
        return service.addProduct(product);
    }

    @GetMapping
    public List<OrganicProduct> getAllProducts() {
        return service.getAllProducts();
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrganicProduct> getProductById(@PathVariable Long id) {

        Optional<OrganicProduct> product = service.getProductById(id);

        if (product.isPresent()) {
            return ResponseEntity.ok(product.get());
        }

        return ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}")
    public OrganicProduct updateProduct(
            @PathVariable Long id,
            @RequestBody OrganicProduct product) {

        return service.updateProduct(id, product);
    }

    @DeleteMapping("/{id}")
    public String deleteProduct(@PathVariable Long id) {

        service.deleteProduct(id);

        return "Product deleted successfully";
    }
}

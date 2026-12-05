
package com.example.organic.Model;

import java.time.LocalDate;
import jakarta.persistence.*;

@Entity
@Table(name = "OrganicProduct")
public class OrganicProduct {

    @Id
    private Long productId;

    private String productName;
    private String productCategory;
    private String farmingMethod;
    
    @Column(unique = true)
    private String productCode;

    private Double pricePerKg;
    private Double availableQuantity;
    private LocalDate harvestDate;
    private Boolean isAvailable;

    public OrganicProduct() {
    }

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public String getProductCategory() {
        return productCategory;
    }

    public void setProductCategory(String productCategory) {
        this.productCategory = productCategory;
    }

    public String getFarmingMethod() {
        return farmingMethod;
    }

    public void setFarmingMethod(String farmingMethod) {
        this.farmingMethod = farmingMethod;
    }

    public String getProductCode() {
        return productCode;
    }

    public void setProductCode(String productCode) {
        this.productCode = productCode;
    }

    public Double getPricePerKg() {
        return pricePerKg;
    }

    public void setPricePerKg(Double pricePerKg) {
        this.pricePerKg = pricePerKg;
    }

    public Double getAvailableQuantity() {
        return availableQuantity;
    }

    public void setAvailableQuantity(Double availableQuantity) {
        this.availableQuantity = availableQuantity;
    }

    public LocalDate getHarvestDate() {
        return harvestDate;
    }

    public void setHarvestDate(LocalDate harvestDate) {
        this.harvestDate = harvestDate;
    }

    public Boolean getIsAvailable() {
        return isAvailable;
    }

    public void setIsAvailable(Boolean isAvailable) {
        this.isAvailable = isAvailable;
    }
}

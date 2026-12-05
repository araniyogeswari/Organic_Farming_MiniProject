
package com.example.organic.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.organic.Model.OrganicProduct;

@Repository
public interface OrganicProductRepository extends JpaRepository<OrganicProduct, Long> {

}

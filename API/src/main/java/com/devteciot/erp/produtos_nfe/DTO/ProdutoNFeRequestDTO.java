package com.devteciot.erp.produtos_nfe.DTO;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ProdutoNFeRequestDTO {

    @NotNull(message = "Informe o produto do ERP.")
    private Long produtoId;
}
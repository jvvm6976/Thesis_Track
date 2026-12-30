package com.example.demo.services;

import com.example.demo.dtos.OrderDetailDTO;
import com.example.demo.exceptions.DataNotFoundException;
import com.example.demo.model.OrderDetail;

import java.util.List;

public interface OrderDetailServiceInterface {

    OrderDetail createOrderDetail(OrderDetailDTO orderDetailDTO) throws DataNotFoundException;

    OrderDetail getOrderDetail(long id) throws DataNotFoundException;

    OrderDetail updateOrderDetail(long id, OrderDetailDTO orderDetailDTO) throws DataNotFoundException;

    void deleteOrderDetail(long id);

    List<OrderDetail> findByOrderId(long orderId);

}

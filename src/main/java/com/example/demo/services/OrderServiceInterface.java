package com.example.demo.services;

import com.example.demo.dtos.OrderDTO;
import com.example.demo.exceptions.DataNotFoundException;
import com.example.demo.model.Order;
import com.example.demo.responses.OrderResponse;

import java.util.List;

public interface OrderServiceInterface {

    Order createOrder(OrderDTO orderDTO) throws DataNotFoundException;

    Order getOrder(long id) throws DataNotFoundException;

    Order updateOrder(long id, OrderDTO orderDTO) throws DataNotFoundException;

    void deleteOrder(long id);

    List<Order> getOrdersByUserId(long userId);
}

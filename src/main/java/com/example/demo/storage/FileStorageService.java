package com.example.demo.storage;

import java.io.InputStream;

public interface FileStorageService {
    void upload(String key, String mimeType, byte[] bytes);
    InputStream download(String key);
    void delete(String key);
    boolean exists(String key);
}

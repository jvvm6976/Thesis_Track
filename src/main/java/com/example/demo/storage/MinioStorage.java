package com.example.demo.storage;

import com.example.demo.exceptions.ApiError;
import io.minio.*;
import io.minio.errors.ErrorResponseException;
import jakarta.annotation.PostConstruct;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.concurrent.Callable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@ConfigurationProperties(prefix = "storage")
record StorageSettings(String endpoint, String accessKey, String secretKey, String bucket) {}

@Service
class MinioStorage implements FileStorageService {
    private static final Logger log = LoggerFactory.getLogger(MinioStorage.class);
    private final MinioClient client;
    private final String bucket;

    MinioStorage(StorageSettings config) {
        client = MinioClient.builder().endpoint(config.endpoint())
            .credentials(config.accessKey(), config.secretKey()).build();
        bucket = config.bucket();
    }

    @PostConstruct
    void ensureBucket() throws Exception {
        if (!client.bucketExists(BucketExistsArgs.builder().bucket(bucket).build())) {
            client.makeBucket(MakeBucketArgs.builder().bucket(bucket).build());
        }
    }

    @Override
    public void upload(String key, String mimeType, byte[] bytes) {
        execute(() -> client.putObject(PutObjectArgs.builder().bucket(bucket).object(key)
            .contentType(mimeType).stream(new ByteArrayInputStream(bytes), bytes.length, -1).build()));
    }

    @Override
    public InputStream download(String key) {
        return execute(() -> client.getObject(GetObjectArgs.builder().bucket(bucket).object(key).build()));
    }

    @Override
    public void delete(String key) {
        execute(() -> {
            client.removeObject(RemoveObjectArgs.builder().bucket(bucket).object(key).build());
            return null;
        });
    }

    @Override
    public boolean exists(String key) {
        return execute(() -> {
            try {
                client.statObject(StatObjectArgs.builder().bucket(bucket).object(key).build());
                return true;
            } catch (ErrorResponseException e) {
                if ("NoSuchKey".equals(e.errorResponse().code())) return false;
                throw e;
            }
        });
    }

    private static <T> T execute(Callable<T> operation) {
        try {
            return operation.call();
        } catch (Exception e) {
            log.error("Không thể truy cập kho tài liệu", e);
            throw new ApiError(HttpStatus.SERVICE_UNAVAILABLE, "Không thể truy cập kho tài liệu. Vui lòng thử lại.");
        }
    }
}

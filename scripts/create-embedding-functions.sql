-- Function to migrate embedding collections with UUID transformation
CREATE OR REPLACE FUNCTION migrate_embedding_collection(
    source_exec_id VARCHAR(255),
    destination_exec_id VARCHAR(255)
) RETURNS INTEGER AS $$
DECLARE
    source_table_name VARCHAR(255);
    dest_table_name VARCHAR(255);
    records_migrated INTEGER := 0;
BEGIN
    -- Construct table names
    source_table_name := source_exec_id || '_embedding';
    dest_table_name := destination_exec_id || '_embedding';
    
    -- Create destination table if it doesn't exist
    EXECUTE format('
        CREATE TABLE IF NOT EXISTS %I (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            collection_id UUID NOT NULL,
            embedding VECTOR(1536),
            metadata JSONB,
            content TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )', dest_table_name);
    
    -- Migrate data with UUID transformation
    EXECUTE format('
        INSERT INTO %I (collection_id, embedding, metadata, content, created_at, updated_at)
        SELECT 
            gen_random_uuid() as collection_id,
            embedding,
            jsonb_set(
                metadata,
                ''{collection_id}'',
                to_jsonb(gen_random_uuid()::text)
            ) as metadata,
            content,
            created_at,
            updated_at
        FROM %I
    ', dest_table_name, source_table_name);
    
    -- Get count of migrated records
    EXECUTE format('SELECT COUNT(*) FROM %I', dest_table_name) INTO records_migrated;
    
    RETURN records_migrated;
END;
$$ LANGUAGE plpgsql;

-- Function to extract media metadata from embeddings
CREATE OR REPLACE FUNCTION extract_media_metadata(
    source_exec_id VARCHAR(255),
    destination_exec_id VARCHAR(255)
) RETURNS TABLE(
    page_image_url TEXT,
    inner_images JSONB
) AS $$
DECLARE
    source_table_name VARCHAR(255);
BEGIN
    source_table_name := source_exec_id || '_embedding';
    
    RETURN QUERY EXECUTE format('
        SELECT 
            metadata->>''page_image'' as page_image_url,
            metadata->''inner_images'' as inner_images
        FROM %I 
        WHERE metadata ? ''page_image'' 
           OR metadata ? ''inner_images''
    ', source_table_name);
END;
$$ LANGUAGE plpgsql;

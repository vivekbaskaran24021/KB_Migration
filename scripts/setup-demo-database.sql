-- Connect to demo_kb_db and run this script
-- psql -U demouser -d demo_kb_db -f scripts/setup-demo-database.sql

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS vector;

-- Create destination tables for execution ID: a1b2c3d4-e5f6-7890-abcd-ef1234567890
-- These will be used as the destination for migration testing

CREATE TABLE IF NOT EXISTS "a1b2c3d4-e5f6-7890-abcd-ef1234567890_collection" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "a1b2c3d4-e5f6-7890-abcd-ef1234567890_embedding" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    collection_id UUID REFERENCES "a1b2c3d4-e5f6-7890-abcd-ef1234567890_collection"(id),
    embedding VECTOR(1536), -- OpenAI embedding dimension
    documents TEXT NOT NULL,
    cmetadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_dest_embedding_collection_id ON "a1b2c3d4-e5f6-7890-abcd-ef1234567890_embedding"(collection_id);
CREATE INDEX IF NOT EXISTS idx_dest_embedding_created_at ON "a1b2c3d4-e5f6-7890-abcd-ef1234567890_embedding"(created_at);
CREATE INDEX IF NOT EXISTS idx_dest_collection_name ON "a1b2c3d4-e5f6-7890-abcd-ef1234567890_collection"(name);

-- Verify empty destination tables
SELECT 
    'Destination Database Status' as info,
    (SELECT COUNT(*) FROM "a1b2c3d4-e5f6-7890-abcd-ef1234567890_collection") as collections_count,
    (SELECT COUNT(*) FROM "a1b2c3d4-e5f6-7890-abcd-ef1234567890_embedding") as embeddings_count;

SELECT 'Demo database setup complete - ready for migration!' as status;

-- Connect to test_kb_db and run this script
-- psql -U testuser -d test_kb_db -f scripts/setup-test-database.sql

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS vector;

-- Create collection table for execution ID: b5709fd9-c69d-4942-8bc2-84688a1ccba3
CREATE TABLE IF NOT EXISTS "b5709fd9-c69d-4942-8bc2-84688a1ccba3_collection" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create embedding table for execution ID: b5709fd9-c69d-4942-8bc2-84688a1ccba3
CREATE TABLE IF NOT EXISTS "b5709fd9-c69d-4942-8bc2-84688a1ccba3_embedding" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    collection_id UUID REFERENCES "b5709fd9-c69d-4942-8bc2-84688a1ccba3_collection"(id),
    embedding VECTOR(1536), -- OpenAI embedding dimension
    documents TEXT NOT NULL,
    cmetadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert comprehensive sample collection data
INSERT INTO "b5709fd9-c69d-4942-8bc2-84688a1ccba3_collection" (id, name, description) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Technical Documentation', 'Collection of technical documents and API references'),
('550e8400-e29b-41d4-a716-446655440002', 'User Manuals', 'Product manuals and user guides'),
('550e8400-e29b-41d4-a716-446655440003', 'Research Papers', 'Academic and research publications');

-- Insert realistic sample embedding data with proper vector dimensions
INSERT INTO "b5709fd9-c69d-4942-8bc2-84688a1ccba3_embedding" (collection_id, embedding, documents, cmetadata) VALUES
-- Technical Documentation entries
(
    '550e8400-e29b-41d4-a716-446655440001',
    (SELECT ARRAY(SELECT random() FROM generate_series(1, 1536)))::VECTOR(1536),
    'Database migration is the process of transferring data from one database to another. This involves careful planning, data validation, and testing to ensure data integrity throughout the process.',
    '{"source": "db_migration_guide.pdf", "page": 1, "type": "technical", "category": "database", "author": "Tech Team"}'
),
(
    '550e8400-e29b-41d4-a716-446655440001',
    (SELECT ARRAY(SELECT random() FROM generate_series(1, 1536)))::VECTOR(1536),
    'API endpoints should be properly documented with request/response examples, authentication requirements, and error handling procedures.',
    '{"source": "api_documentation.md", "page": 5, "type": "technical", "category": "api", "version": "v2.1"}'
),
(
    '550e8400-e29b-41d4-a716-446655440001',
    (SELECT ARRAY(SELECT random() FROM generate_series(1, 1536)))::VECTOR(1536),
    'PostgreSQL vector extensions enable efficient storage and querying of high-dimensional embedding vectors for AI applications.',
    '{"source": "postgres_vectors.pdf", "page": 12, "type": "technical", "category": "database", "tags": ["postgresql", "vectors", "ai"]}'
),

-- User Manual entries
(
    '550e8400-e29b-41d4-a716-446655440002',
    (SELECT ARRAY(SELECT random() FROM generate_series(1, 1536)))::VECTOR(1536),
    'To get started with the migration tool, first configure your source and destination databases in the Configuration tab.',
    '{"source": "user_manual_v1.pdf", "page": 3, "type": "manual", "section": "getting_started", "difficulty": "beginner"}'
),
(
    '550e8400-e29b-41d4-a716-446655440002',
    (SELECT ARRAY(SELECT random() FROM generate_series(1, 1536)))::VECTOR(1536),
    'CSV export functionality allows you to download your embedding data in a standardized format for backup or analysis purposes.',
    '{"source": "user_manual_v1.pdf", "page": 15, "type": "manual", "section": "csv_export", "feature": "export"}'
),
(
    '550e8400-e29b-41d4-a716-446655440002',
    (SELECT ARRAY(SELECT random() FROM generate_series(1, 1536)))::VECTOR(1536),
    'The migration dashboard provides real-time progress tracking and detailed status information for ongoing data transfers.',
    '{"source": "user_manual_v1.pdf", "page": 22, "type": "manual", "section": "migration_dashboard", "feature": "monitoring"}'
),

-- Research Papers entries
(
    '550e8400-e29b-41d4-a716-446655440003',
    (SELECT ARRAY(SELECT random() FROM generate_series(1, 1536)))::VECTOR(1536),
    'Vector databases have emerged as a critical infrastructure component for modern AI applications, enabling efficient similarity search and retrieval.',
    '{"source": "vector_db_research_2024.pdf", "page": 1, "type": "research", "journal": "AI Database Review", "year": 2024, "authors": ["Dr. Smith", "Prof. Johnson"]}'
),
(
    '550e8400-e29b-41d4-a716-446655440003',
    (SELECT ARRAY(SELECT random() FROM generate_series(1, 1536)))::VECTOR(1536),
    'Large language models require sophisticated embedding techniques to capture semantic relationships between textual content.',
    '{"source": "llm_embeddings_study.pdf", "page": 8, "type": "research", "journal": "Machine Learning Quarterly", "year": 2024, "impact_factor": 4.2}'
),
(
    '550e8400-e29b-41d4-a716-446655440003',
    (SELECT ARRAY(SELECT random() FROM generate_series(1, 1536)))::VECTOR(1536),
    'Data migration strategies in cloud environments must consider latency, bandwidth, and cost optimization factors.',
    '{"source": "cloud_migration_patterns.pdf", "page": 45, "type": "research", "conference": "CloudTech 2024", "keywords": ["cloud", "migration", "optimization"]}'
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_embedding_collection_id ON "b5709fd9-c69d-4942-8bc2-84688a1ccba3_embedding"(collection_id);
CREATE INDEX IF NOT EXISTS idx_embedding_created_at ON "b5709fd9-c69d-4942-8bc2-84688a1ccba3_embedding"(created_at);
CREATE INDEX IF NOT EXISTS idx_collection_name ON "b5709fd9-c69d-4942-8bc2-84688a1ccba3_collection"(name);

-- Verify data with detailed statistics
SELECT 
    'Data Summary' as info,
    (SELECT COUNT(*) FROM "b5709fd9-c69d-4942-8bc2-84688a1ccba3_collection") as total_collections,
    (SELECT COUNT(*) FROM "b5709fd9-c69d-4942-8bc2-84688a1ccba3_embedding") as total_embeddings;

-- Show sample data with collection relationships
SELECT 
    c.name as collection_name,
    COUNT(e.id) as embedding_count,
    c.description
FROM "b5709fd9-c69d-4942-8bc2-84688a1ccba3_collection" c
LEFT JOIN "b5709fd9-c69d-4942-8bc2-84688a1ccba3_embedding" e ON c.id = e.collection_id
GROUP BY c.id, c.name, c.description
ORDER BY c.name;

-- Show sample embedding data
SELECT 
    e.id as embedding_id,
    c.name as collection_name,
    LEFT(e.documents, 100) || '...' as document_preview,
    e.cmetadata->>'source' as source_file,
    e.cmetadata->>'type' as content_type
FROM "b5709fd9-c69d-4942-8bc2-84688a1ccba3_embedding" e
JOIN "b5709fd9-c69d-4942-8bc2-84688a1ccba3_collection" c ON e.collection_id = c.id
ORDER BY c.name, e.created_at
LIMIT 5;

SELECT 'Test database setup complete with sample data!' as status;

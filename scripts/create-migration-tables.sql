-- Create migration tracking tables
CREATE TABLE IF NOT EXISTS migration_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_exec_id VARCHAR(255) NOT NULL,
    destination_exec_id VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP,
    records_migrated INTEGER DEFAULT 0,
    files_migrated INTEGER DEFAULT 0,
    data_transferred_bytes BIGINT DEFAULT 0,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create migration steps tracking
CREATE TABLE IF NOT EXISTS migration_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    migration_job_id UUID REFERENCES migration_jobs(id) ON DELETE CASCADE,
    step_name VARCHAR(255) NOT NULL,
    step_order INTEGER NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    progress INTEGER DEFAULT 0,
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create migration logs table
CREATE TABLE IF NOT EXISTS migration_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    migration_job_id UUID REFERENCES migration_jobs(id) ON DELETE CASCADE,
    log_level VARCHAR(20) DEFAULT 'INFO',
    message TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create media migration tracking
CREATE TABLE IF NOT EXISTS media_migrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    migration_job_id UUID REFERENCES migration_jobs(id) ON DELETE CASCADE,
    source_path VARCHAR(500) NOT NULL,
    destination_path VARCHAR(500) NOT NULL,
    file_size BIGINT,
    file_type VARCHAR(100),
    status VARCHAR(50) DEFAULT 'pending',
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_migration_jobs_status ON migration_jobs(status);
CREATE INDEX IF NOT EXISTS idx_migration_jobs_start_time ON migration_jobs(start_time);
CREATE INDEX IF NOT EXISTS idx_migration_steps_job_id ON migration_steps(migration_job_id);
CREATE INDEX IF NOT EXISTS idx_migration_logs_job_id ON migration_logs(migration_job_id);
CREATE INDEX IF NOT EXISTS idx_media_migrations_job_id ON media_migrations(migration_job_id);

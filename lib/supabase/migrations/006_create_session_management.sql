-- Create session management tables
-- This migration adds user session tracking and activity logging

-- Create user_sessions table to track active user sessions
CREATE TABLE IF NOT EXISTS user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    session_id TEXT NOT NULL UNIQUE,
    ip_address INET,
    user_agent TEXT,
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    ended_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create session_activities table to log user activities
CREATE TABLE IF NOT EXISTS session_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id TEXT NOT NULL REFERENCES user_sessions(session_id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_session_id ON user_sessions(session_id);
CREATE INDEX idx_user_sessions_active ON user_sessions(user_id, is_active) WHERE is_active = true;
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at) WHERE is_active = true;
CREATE INDEX idx_user_sessions_last_activity ON user_sessions(last_activity DESC);

CREATE INDEX idx_session_activities_session_id ON session_activities(session_id);
CREATE INDEX idx_session_activities_timestamp ON session_activities(timestamp DESC);
CREATE INDEX idx_session_activities_action ON session_activities(action);

-- Enable RLS on session tables
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_activities ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_sessions table
CREATE POLICY "Users can view their own sessions" ON user_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own sessions" ON user_sessions
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own sessions" ON user_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all sessions in their restaurant" ON user_sessions
    FOR SELECT USING (
        user_id IN (
            SELECT ru.user_id 
            FROM restaurant_users ru
            WHERE ru.restaurant_id IN (
                SELECT restaurant_id 
                FROM restaurant_users 
                WHERE user_id = auth.uid() 
                AND role IN ('owner', 'admin')
                AND is_active = true
            )
        )
    );

-- RLS Policies for session_activities table
CREATE POLICY "Users can view activities for their own sessions" ON session_activities
    FOR SELECT USING (
        session_id IN (
            SELECT session_id 
            FROM user_sessions 
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert activities for their own sessions" ON session_activities
    FOR INSERT WITH CHECK (
        session_id IN (
            SELECT session_id 
            FROM user_sessions 
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Admins can view all activities in their restaurant" ON session_activities
    FOR SELECT USING (
        session_id IN (
            SELECT us.session_id 
            FROM user_sessions us
            JOIN restaurant_users ru ON us.user_id = ru.user_id
            WHERE ru.restaurant_id IN (
                SELECT restaurant_id 
                FROM restaurant_users 
                WHERE user_id = auth.uid() 
                AND role IN ('owner', 'admin')
                AND is_active = true
            )
        )
    );

-- Create function to automatically clean up expired sessions
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS void AS $
BEGIN
    UPDATE user_sessions 
    SET is_active = false, 
        ended_at = NOW(),
        updated_at = NOW()
    WHERE expires_at < NOW() 
    AND is_active = true;
END;
$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to end all sessions for a user
CREATE OR REPLACE FUNCTION end_all_user_sessions(target_user_id UUID)
RETURNS void AS $
BEGIN
    UPDATE user_sessions 
    SET is_active = false, 
        ended_at = NOW(),
        updated_at = NOW()
    WHERE user_id = target_user_id 
    AND is_active = true;
END;
$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get active session count for a user
CREATE OR REPLACE FUNCTION get_active_session_count(target_user_id UUID)
RETURNS INTEGER AS $
BEGIN
    RETURN (
        SELECT COUNT(*) 
        FROM user_sessions 
        WHERE user_id = target_user_id 
        AND is_active = true 
        AND expires_at > NOW()
    );
END;
$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to extend session expiry
CREATE OR REPLACE FUNCTION extend_session(target_session_id TEXT, extension_hours INTEGER DEFAULT 24)
RETURNS BOOLEAN AS $
BEGIN
    UPDATE user_sessions 
    SET expires_at = NOW() + (extension_hours || ' hours')::INTERVAL,
        last_activity = NOW(),
        updated_at = NOW()
    WHERE session_id = target_session_id 
    AND is_active = true;
    
    RETURN FOUND;
END;
$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add updated_at trigger for user_sessions
CREATE OR REPLACE TRIGGER update_user_sessions_updated_at
    BEFORE UPDATE ON user_sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON user_sessions TO authenticated;
GRANT ALL ON session_activities TO authenticated;
GRANT EXECUTE ON FUNCTION cleanup_expired_sessions() TO authenticated;
GRANT EXECUTE ON FUNCTION end_all_user_sessions(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_active_session_count(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION extend_session(TEXT, INTEGER) TO authenticated;

-- Create a scheduled job to clean up expired sessions (if pg_cron is available)
-- This would typically be set up separately in production
-- SELECT cron.schedule('cleanup-expired-sessions', '0 */6 * * *', 'SELECT cleanup_expired_sessions();');

-- Add some sample data for testing (optional - remove in production)
DO $
BEGIN
    -- Only insert if no sessions exist yet (for development)
    IF NOT EXISTS (SELECT 1 FROM user_sessions LIMIT 1) THEN
        -- This is just for development testing
        INSERT INTO user_sessions (user_id, session_id, ip_address, user_agent, expires_at)
        SELECT 
            '00000000-0000-0000-0000-000000000000'::UUID,
            'test-session-' || generate_random_uuid()::TEXT,
            '127.0.0.1'::INET,
            'Test User Agent',
            NOW() + INTERVAL '24 hours'
        WHERE EXISTS (SELECT 1 FROM restaurant_users LIMIT 1);
    END IF;
END $;
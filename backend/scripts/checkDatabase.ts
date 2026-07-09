/**
 * Database and Auth Check Script
 * Verifies that all required tables, columns, and auth setup exists
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface CheckResult {
    name: string;
    status: 'pass' | 'fail' | 'warning';
    message: string;
}

const results: CheckResult[] = [];

async function checkTable(tableName: string, requiredColumns: string[]): Promise<void> {
    try {
        const { data, error } = await supabase
            .from(tableName)
            .select('*')
            .limit(1);

        if (error) {
            if (error.message.includes('does not exist')) {
                results.push({
                    name: `Table: ${tableName}`,
                    status: 'fail',
                    message: `❌ Table '${tableName}' does not exist`,
                });
            } else {
                results.push({
                    name: `Table: ${tableName}`,
                    status: 'warning',
                    message: `⚠️  Table '${tableName}' exists but has issues: ${error.message}`,
                });
            }
            return;
        }

        results.push({
            name: `Table: ${tableName}`,
            status: 'pass',
            message: `✅ Table '${tableName}' exists`,
        });

        // Check columns if data exists
        if (data && data.length > 0) {
            const existingColumns = Object.keys(data[0]);
            const missingColumns = requiredColumns.filter(col => !existingColumns.includes(col));

            if (missingColumns.length > 0) {
                results.push({
                    name: `Columns: ${tableName}`,
                    status: 'warning',
                    message: `⚠️  Missing columns in '${tableName}': ${missingColumns.join(', ')}`,
                });
            } else {
                results.push({
                    name: `Columns: ${tableName}`,
                    status: 'pass',
                    message: `✅ All required columns exist in '${tableName}'`,
                });
            }
        }
    } catch (error: any) {
        results.push({
            name: `Table: ${tableName}`,
            status: 'fail',
            message: `❌ Error checking '${tableName}': ${error.message}`,
        });
    }
}

async function checkEnvironmentVariables(): Promise<void> {
    const requiredVars = [
        'SUPABASE_URL',
        'SUPABASE_SERVICE_ROLE_KEY',
        'BETTER_AUTH_SECRET',
        'BETTER_AUTH_URL',
        'BETTER_AUTH_API_KEY',
        'EMAIL_USER',
        'EMAIL_PASSWORD',
        'EMAIL_FROM',
    ];

    const missing = requiredVars.filter(varName => !process.env[varName]);

    if (missing.length === 0) {
        results.push({
            name: 'Environment Variables',
            status: 'pass',
            message: '✅ All required environment variables are set',
        });
    } else {
        results.push({
            name: 'Environment Variables',
            status: 'fail',
            message: `❌ Missing environment variables: ${missing.join(', ')}`,
        });
    }
}

async function checkBetterAuthSetup(): Promise<void> {
    try {
        // Check if Better Auth database file exists
        const fs = require('fs');
        const path = require('path');
        const dbPath = path.join(__dirname, '..', 'better-auth.db');

        if (fs.existsSync(dbPath)) {
            results.push({
                name: 'Better Auth Database',
                status: 'pass',
                message: '✅ Better Auth SQLite database exists',
            });
        } else {
            results.push({
                name: 'Better Auth Database',
                status: 'warning',
                message: '⚠️  Better Auth database will be created on first run',
            });
        }
    } catch (error: any) {
        results.push({
            name: 'Better Auth Database',
            status: 'warning',
            message: `⚠️  Could not check Better Auth database: ${error.message}`,
        });
    }
}

async function runChecks(): Promise<void> {
    console.log('\n🔍 Starting Database and Auth Check...\n');
    console.log('═'.repeat(70));
    console.log('\n');

    // Check environment variables
    await checkEnvironmentVariables();

    // Check Better Auth setup
    await checkBetterAuthSetup();

    // Check required tables
    console.log('\n📊 Checking Supabase Tables...\n');

    await checkTable('schools', ['id', 'name', 'email', 'phone', 'created_at']);
    await checkTable('users', ['id', 'school_id', 'role', 'full_name', 'email', 'status']);
    await checkTable('classes', ['id', 'school_id', 'name', 'code']);
    await checkTable('sections', ['id', 'school_id', 'class_id', 'name']);
    await checkTable('students', ['id', 'school_id', 'class_id', 'section_id', 'full_name', 'email']);
    await checkTable('parent_student_links', ['parent_id', 'student_id', 'relationship']);
    await checkTable('attendance', ['id', 'school_id', 'student_id', 'status', 'date']);
    await checkTable('grades', ['id', 'school_id', 'student_id', 'semester', 'subjects']);
    await checkTable('calendar', ['id', 'school_id', 'title', 'start_date']);
    await checkTable('chat_messages', ['id', 'school_id', 'sender_id', 'receiver_id', 'content']);
    await checkTable('materials', ['id', 'school_id', 'title', 'file_url']);

    // Check for migration-specific tables
    await checkTable('password_resets', ['id', 'email', 'otp', 'expires_at']);

    // Print results
    console.log('\n');
    console.log('═'.repeat(70));
    console.log('\n📋 CHECK RESULTS:\n');

    const passed = results.filter(r => r.status === 'pass');
    const warnings = results.filter(r => r.status === 'warning');
    const failed = results.filter(r => r.status === 'fail');

    // Print all results
    results.forEach(result => {
        console.log(result.message);
    });

    console.log('\n');
    console.log('═'.repeat(70));
    console.log('\n📊 SUMMARY:\n');
    console.log(`✅ Passed: ${passed.length}`);
    console.log(`⚠️  Warnings: ${warnings.length}`);
    console.log(`❌ Failed: ${failed.length}`);
    console.log('\n');

    // Recommendations
    if (failed.length > 0) {
        console.log('🚨 CRITICAL ISSUES FOUND:\n');
        failed.forEach(result => {
            console.log(`   ${result.message}`);
        });
        console.log('\n❗ You must fix these issues before proceeding with migration.\n');
    }

    if (warnings.length > 0) {
        console.log('⚠️  WARNINGS:\n');
        warnings.forEach(result => {
            console.log(`   ${result.message}`);
        });
        console.log('\n💡 These should be addressed but won\'t block migration.\n');
    }

    if (failed.length === 0 && warnings.length <= 2) {
        console.log('🎉 ALL CHECKS PASSED!\n');
        console.log('✅ Your database is ready for Better Auth migration.\n');
        console.log('📝 Next steps:');
        console.log('   1. Run: npm run migrate (to apply any pending migrations)');
        console.log('   2. Test school registration endpoint');
        console.log('   3. Update your frontend to use /api/v2/* endpoints\n');
    } else {
        console.log('📝 NEXT STEPS:\n');

        if (failed.some(f => f.name.includes('password_resets'))) {
            console.log('   1. Run the migration SQL:');
            console.log('      - Open Supabase SQL Editor');
            console.log('      - Run: backend/db/migrations/001_add_password_resets.sql\n');
        }

        if (warnings.some(w => w.message.includes('access_code'))) {
            console.log('   2. Add missing columns:');
            console.log('      ALTER TABLE students ADD COLUMN access_code TEXT;');
            console.log('      ALTER TABLE schools ADD COLUMN school_key TEXT UNIQUE;\n');
        }
    }

    console.log('═'.repeat(70));
    console.log('\n');
}

// Run the checks
runChecks()
    .then(() => {
        process.exit(0);
    })
    .catch((error) => {
        console.error('❌ Error running checks:', error);
        process.exit(1);
    });

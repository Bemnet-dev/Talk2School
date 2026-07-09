'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import apiClient from '@/lib/api';

export default function TestApiPage() {
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const testConnection = async () => {
        setLoading(true);
        try {
            const response = await fetch('http://localhost:5000/', {
                method: 'GET',
            });
            const data = await response.text();
            setResult({ success: true, message: data, status: response.status });
        } catch (error: any) {
            setResult({ success: false, error: error.message });
        } finally {
            setLoading(false);
        }
    };

    const testLogin = async () => {
        setLoading(true);
        try {
            const response = await apiClient.post('/api/v2/school/login', {
                email: 'test@school.com',
                password: 'Password123!',
            });
            setResult({ success: true, data: response.data });
        } catch (error: any) {
            setResult({
                success: false,
                error: error.message,
                response: error.response?.data
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto p-8">
            <h1 className="text-3xl font-bold mb-8">API Connection Test</h1>

            <Card className="p-6 space-y-4">
                <div className="flex gap-4">
                    <Button onClick={testConnection} disabled={loading}>
                        Test Backend Connection
                    </Button>
                    <Button onClick={testLogin} disabled={loading} variant="outline">
                        Test Login Endpoint
                    </Button>
                </div>

                {result && (
                    <div className="mt-4">
                        <h3 className="font-semibold mb-2">Result:</h3>
                        <pre className="bg-gray-100 p-4 rounded overflow-auto">
                            {JSON.stringify(result, null, 2)}
                        </pre>
                    </div>
                )}

                <div className="mt-4 text-sm text-gray-600">
                    <p>Backend URL: {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}</p>
                    <p>Make sure backend is running on port 5000</p>
                </div>
            </Card>
        </div>
    );
}

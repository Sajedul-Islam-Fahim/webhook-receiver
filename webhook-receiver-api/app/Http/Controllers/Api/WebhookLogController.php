<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WebhookEndpoint;
use App\Models\WebhookLog;
use App\Models\RetryLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class WebhookLogController extends Controller
{
    public function index(Request $request, WebhookEndpoint $webhookEndpoint)
    {
        $this->authorize('view', $webhookEndpoint);

        $query = $webhookEndpoint->logs();

        if ($request->method)   $query->where('method', strtoupper($request->method));
        if ($request->is_read !== null) $query->where('is_read', $request->is_read === 'true');
        if ($request->date)     $query->whereDate('created_at', $request->date);

        $logs = $query->latest()->paginate(20);

        return response()->json($logs);
    }

    public function show(WebhookEndpoint $webhookEndpoint, WebhookLog $webhookLog)
    {
        $this->authorize('view', $webhookEndpoint);

        if (!$webhookLog->is_read) {
            $webhookLog->update(['is_read' => true]);
        }

        return response()->json($webhookLog->load('retryLogs'));
    }

    public function destroy(WebhookEndpoint $webhookEndpoint, WebhookLog $webhookLog)
    {
        $this->authorize('delete', $webhookEndpoint);
        $webhookLog->retryLogs()->delete();
        $webhookLog->delete();

        return response()->json(['message' => 'Log deleted successfully']);
    }

    public function clearAll(WebhookEndpoint $webhookEndpoint)
    {
        $this->authorize('delete', $webhookEndpoint);
        $webhookEndpoint->logs()->delete();

        return response()->json(['message' => 'All logs cleared successfully']);
    }

    public function markAllRead(WebhookEndpoint $webhookEndpoint)
    {
        $this->authorize('update', $webhookEndpoint);
        $webhookEndpoint->logs()->where('is_read', false)->update(['is_read' => true]);

        return response()->json(['message' => 'All logs marked as read']);
    }

    public function retry(Request $request, WebhookEndpoint $webhookEndpoint, WebhookLog $webhookLog)
    {
        $this->authorize('view', $webhookEndpoint);

        $data = $request->validate([
            'retry_url' => 'required|url',
        ]);

        try {
            $response = Http::timeout(10)
                ->withHeaders($webhookLog->headers ?? [])
                ->{strtolower($webhookLog->method)}(
                    $data['retry_url'],
                    json_decode($webhookLog->body, true) ?? []
                );

            $retryLog = RetryLog::create([
                'webhook_log_id'  => $webhookLog->id,
                'retry_url'       => $data['retry_url'],
                'response_status' => $response->status(),
                'response_body'   => $response->body(),
                'success'         => $response->successful(),
            ]);

            return response()->json([
                'message'    => 'Webhook retried successfully',
                'retry_log'  => $retryLog,
            ]);
        } catch (\Exception $e) {
            $retryLog = RetryLog::create([
                'webhook_log_id'  => $webhookLog->id,
                'retry_url'       => $data['retry_url'],
                'response_status' => null,
                'response_body'   => $e->getMessage(),
                'success'         => false,
            ]);

            return response()->json([
                'message'   => 'Retry failed: ' . $e->getMessage(),
                'retry_log' => $retryLog,
            ], 422);
        }
    }
}

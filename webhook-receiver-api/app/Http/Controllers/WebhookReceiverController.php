<?php

namespace App\Http\Controllers;

use App\Models\WebhookEndpoint;
use App\Models\WebhookLog;
use Illuminate\Http\Request;

class WebhookReceiverController extends Controller
{
    public function receive(Request $request, string $uuid)
    {
        $endpoint = WebhookEndpoint::where('uuid', $uuid)->first();

        if (!$endpoint || !$endpoint->is_active) {
            return response()->json(['message' => 'Endpoint not found or inactive'], 404);
        }

        // Filter sensitive headers
        $headers = collect($request->headers->all())
            ->except(['host', 'cookie', 'authorization'])
            ->toArray();

        // Store the log
        WebhookLog::create([
            'webhook_endpoint_id' => $endpoint->id,
            'method'              => $request->method(),
            'ip_address'          => $request->ip(),
            'headers'             => $headers,
            'query_params'        => $request->query->all(),
            'body'                => $request->getContent(),
            'content_type'        => $request->header('Content-Type'),
            'response_status'     => 200,
            'is_read'             => false,
        ]);

        // Increment total requests
        $endpoint->increment('total_requests');

        // Auto delete old logs
        if ($endpoint->auto_delete_days) {
            $endpoint->logs()
                ->where('created_at', '<', now()->subDays($endpoint->auto_delete_days))
                ->delete();
        }

        return response()->json(['message' => 'Webhook received successfully'], 200);
    }
}

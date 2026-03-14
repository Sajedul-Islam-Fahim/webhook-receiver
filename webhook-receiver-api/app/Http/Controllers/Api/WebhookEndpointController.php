<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WebhookEndpoint;
use Illuminate\Http\Request;

class WebhookEndpointController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            $request->user()->webhookEndpoints()->latest()->get()->map(function ($endpoint) {
                $endpoint->endpoint_url = $endpoint->endpoint_url;
                return $endpoint;
            })
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'             => 'required|string|max:255',
            'retry_url'        => 'nullable|url',
            'auto_delete_days' => 'nullable|integer|min:1|max:90',
        ]);

        $data['user_id'] = $request->user()->id;

        $endpoint = WebhookEndpoint::create($data);
        $endpoint->endpoint_url = $endpoint->endpoint_url;

        return response()->json($endpoint, 201);
    }

    public function show(WebhookEndpoint $webhookEndpoint)
    {
        $this->authorize('view', $webhookEndpoint);
        $webhookEndpoint->endpoint_url = $webhookEndpoint->endpoint_url;
        return response()->json($webhookEndpoint);
    }

    public function update(Request $request, WebhookEndpoint $webhookEndpoint)
    {
        $this->authorize('update', $webhookEndpoint);

        $data = $request->validate([
            'name'             => 'sometimes|required|string|max:255',
            'retry_url'        => 'nullable|url',
            'auto_delete_days' => 'nullable|integer|min:1|max:90',
            'is_active'        => 'boolean',
        ]);

        $webhookEndpoint->update($data);
        $webhookEndpoint->endpoint_url = $webhookEndpoint->endpoint_url;

        return response()->json($webhookEndpoint);
    }

    public function destroy(WebhookEndpoint $webhookEndpoint)
    {
        $this->authorize('delete', $webhookEndpoint);
        $webhookEndpoint->logs()->delete();
        $webhookEndpoint->delete();

        return response()->json(['message' => 'Endpoint deleted successfully']);
    }
}

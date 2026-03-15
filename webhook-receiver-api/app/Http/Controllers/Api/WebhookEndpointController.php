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

    public function show(WebhookEndpoint $endpoint)
    {
        $this->authorize('view', $endpoint);
        $endpoint->endpoint_url = $endpoint->endpoint_url;
        return response()->json($endpoint);
    }


    public function update(Request $request, WebhookEndpoint $endpoint)
    {
        $this->authorize('update', $endpoint);

        $data = $request->validate([
            'name'             => 'sometimes|required|string|max:255',
            'retry_url'        => 'nullable|url',
            'auto_delete_days' => 'nullable|integer|min:1|max:90',
            'is_active'        => 'boolean',
        ]);

        $endpoint->update($data);
        $endpoint->endpoint_url = $endpoint->endpoint_url;

        return response()->json($endpoint);
    }

    public function destroy(WebhookEndpoint $endpoint)
    {
        $this->authorize('delete', $endpoint);
        $endpoint->logs()->delete();
        $endpoint->delete();

        return response()->json(['message' => 'Endpoint deleted successfully']);
    }
}

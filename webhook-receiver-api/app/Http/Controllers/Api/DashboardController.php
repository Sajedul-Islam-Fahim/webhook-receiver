<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WebhookLog;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $endpointIds = $request->user()->webhookEndpoints()->pluck('id');
        $endpoints   = $request->user()->webhookEndpoints();

        $totalLogs = WebhookLog::whereIn('webhook_endpoint_id', $endpointIds)->count();
        $unreadLogs = WebhookLog::whereIn('webhook_endpoint_id', $endpointIds)->where('is_read', false)->count();

        $todayLogs = WebhookLog::whereIn('webhook_endpoint_id', $endpointIds)
            ->whereDate('created_at', today())->count();

        $methodStats = WebhookLog::whereIn('webhook_endpoint_id', $endpointIds)
            ->selectRaw('method, COUNT(*) as count')
            ->groupBy('method')
            ->orderByDesc('count')
            ->get();

        $recentLogs = WebhookLog::whereIn('webhook_endpoint_id', $endpointIds)
            ->with('endpoint:id,name,uuid')
            ->latest()
            ->limit(5)
            ->get();

        return response()->json([
            'total_endpoints'  => (clone $endpoints)->count(),
            'active_endpoints' => (clone $endpoints)->where('is_active', true)->count(),
            'total_logs'       => $totalLogs,
            'unread_logs'      => $unreadLogs,
            'today_logs'       => $todayLogs,
            'method_stats'     => $methodStats,
            'recent_logs'      => $recentLogs,
        ]);
    }
}

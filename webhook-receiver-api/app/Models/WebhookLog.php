<?php

namespace App\Models;

use App\Models\RetryLog;
use App\Models\WebhookEndpoint;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WebhookLog extends Model
{
    use HasFactory;
    protected $fillable = [
        'webhook_endpoint_id',
        'method',
        'ip_address',
        'headers',
        'query_params',
        'body',
        'content_type',
        'response_status',
        'is_read',
    ];

    protected $casts = [
        'headers'      => 'array',
        'query_params' => 'array',
        'is_read'      => 'boolean',
    ];

    public function endpoint()
    {
        return $this->belongsTo(WebhookEndpoint::class, 'webhook_endpoint_id');
    }

    public function retryLogs()
    {
        return $this->hasMany(RetryLog::class);
    }
}

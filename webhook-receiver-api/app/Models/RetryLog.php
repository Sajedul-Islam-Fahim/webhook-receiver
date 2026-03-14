<?php

namespace App\Models;

use App\Models\WebhookLog;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RetryLog extends Model
{
    use HasFactory;
    protected $fillable = [
        'webhook_log_id',
        'retry_url',
        'response_status',
        'response_body',
        'success',
    ];

    protected $casts = [
        'success' => 'boolean',
    ];

    public function webhookLog()
    {
        return $this->belongsTo(WebhookLog::class);
    }
}

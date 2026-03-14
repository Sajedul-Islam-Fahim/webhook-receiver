<?php

namespace App\Models;

use App\Models\User;
use App\Models\WebhookLog;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class WebhookEndpoint extends Model
{
    use HasFactory;
    protected $fillable = [
        'user_id',
        'name',
        'uuid',
        'is_active',
        'retry_url',
        'auto_delete_days',
        'total_requests',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    protected static function boot()
    {
        parent::boot();
        static::creating(function ($model) {
            $model->uuid = $model->uuid ?? Str::uuid();
        });
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function logs()
    {
        return $this->hasMany(WebhookLog::class);
    }

    public function getEndpointUrlAttribute(): string
    {
        return config('app.url') . '/webhook/' . $this->uuid;
    }
}

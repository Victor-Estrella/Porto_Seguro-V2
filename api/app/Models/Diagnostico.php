<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Diagnostico extends Model
{
    protected $fillable = ['descricao', 'area', 'titulo', 'causas', 'urgencia', 'preco_min', 'preco_max', 'orientacao'];

    protected $casts = ['causas' => 'array'];
}

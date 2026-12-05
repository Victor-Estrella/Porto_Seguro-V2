<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Peca extends Model
{
    protected $fillable = ['nome', 'preco'];

    protected $casts = ['preco' => 'float'];
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Oficina extends Model
{
    public $timestamps = false;

    protected $fillable = ['nome', 'endereco', 'telefone', 'especialidade'];
}

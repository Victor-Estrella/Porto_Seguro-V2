<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Carro extends Model
{
    protected $fillable = ['marca', 'modelo', 'ano', 'quilometragem'];

    public function diagnosticos()
    {
        return $this->hasMany(Diagnostico::class)->latest()->latest('id');
    }
}

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('carros', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('marca');
            $table->string('modelo');
            $table->unsignedSmallInteger('ano');
            $table->unsignedInteger('quilometragem');
            $table->timestamps();
        });
        Schema::create('diagnosticos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('carro_id')->constrained()->cascadeOnDelete();
            $table->string('descricao', 500);
            $table->string('area')->nullable();
            $table->string('titulo');
            $table->json('causas');
            $table->string('urgencia');
            $table->unsignedInteger('preco_min');
            $table->unsignedInteger('preco_max');
            $table->string('orientacao', 500);
            $table->timestamps();
        });
        Schema::create('pecas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('nome');
            $table->decimal('preco', 10, 2);
            $table->timestamps();
        });
        Schema::create('oficinas', function (Blueprint $table) {
            $table->id();
            $table->string('nome');
            $table->string('endereco');
            $table->string('telefone');
            $table->string('especialidade');
        });
        Schema::create('avaliacoes', function (Blueprint $table) {
            $table->id();
            $table->string('nome');
            $table->string('mensagem', 500);
            $table->unsignedTinyInteger('nota');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['avaliacoes', 'oficinas', 'pecas', 'diagnosticos', 'carros'] as $tabela) {
            Schema::dropIfExists($tabela);
        }
    }
};

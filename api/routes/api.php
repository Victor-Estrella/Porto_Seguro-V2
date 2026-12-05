<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CarroController;
use App\Models\Avaliacao;
use App\Models\Oficina;
use App\Models\Peca;
use App\Services\Diagnosticador;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:30,1')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    // demonstração da página inicial: calcula e não salva nada
    Route::post('diagnosticar', function (Request $request) {
        $data = CarroController::relato($request);

        return Diagnosticador::analisar($data['descricao'], $data['area'] ?? null);
    });
    Route::post('avaliacoes', fn (Request $request) => response()->json(Avaliacao::create($request->validate([
        'nome' => ['required', 'string', 'max:100'],
        'mensagem' => ['required', 'string', 'max:500'],
        'nota' => ['required', 'integer', 'between:1,5'],
    ])), 201));
});

Route::get('avaliacoes', fn () => Avaliacao::latest()->latest('id')->take(9)->get());

Route::middleware('auth:sanctum')->group(function () {
    Route::get('me', fn (Request $request) => $request->user());
    Route::post('logout', [AuthController::class, 'logout']);
    Route::apiResource('carros', CarroController::class)->parameters(['carros' => 'id']);
    Route::post('carros/{id}/diagnosticos', [CarroController::class, 'diagnosticar']);

    Route::get('oficinas', fn () => Oficina::orderBy('nome')->get());

    // média por peça, juntando o que todos cadastraram, sem expor quem informou
    Route::get('pecas', fn () => Peca::selectRaw('nome, count(*) as informes, avg(preco) as media, min(preco) as menor, max(preco) as maior')
        ->groupBy('nome')->orderBy('nome')->get());
    Route::post('pecas', function (Request $request) {
        $data = $request->validate(['nome' => ['required', 'string', 'max:80'], 'preco' => ['required', 'numeric', 'between:0.01,1000000']]);
        $peca = new Peca(['nome' => preg_replace_callback('/ (De|Da|Do|Das|Dos|E) /u', fn ($m) => mb_strtolower($m[0]), mb_convert_case(trim($data['nome']), MB_CASE_TITLE)), 'preco' => $data['preco']]);
        $peca->user_id = $request->user()->id;
        $peca->save();

        return response()->json($peca, 201);
    });
});

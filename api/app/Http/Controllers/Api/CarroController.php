<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Diagnosticador;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CarroController extends Controller
{
    public function index(Request $request)
    {
        return $request->user()->carros()->withCount('diagnosticos')->latest('id')->get();
    }

    public function store(Request $request)
    {
        return response()->json($request->user()->carros()->create($this->dados($request)), 201);
    }

    public function show(Request $request, string $id)
    {
        return $this->meu($request, $id)->load('diagnosticos');
    }

    public function update(Request $request, string $id)
    {
        $carro = $this->meu($request, $id);
        $carro->update($this->dados($request));

        return $carro;
    }

    public function destroy(Request $request, string $id)
    {
        $this->meu($request, $id)->delete();

        return response()->noContent();
    }

    public function diagnosticar(Request $request, string $id)
    {
        $carro = $this->meu($request, $id);
        $data = self::relato($request);
        $resultado = Diagnosticador::analisar($data['descricao'], $data['area'] ?? null);

        return response()->json($carro->diagnosticos()->create(['descricao' => $data['descricao']] + $resultado), 201);
    }

    public static function relato(Request $request): array
    {
        return $request->validate([
            'descricao' => ['required', 'string', 'max:500'],
            'area' => ['nullable', Rule::in(Diagnosticador::AREAS)],
        ]);
    }

    /** Carro de outra pessoa responde 404, como se não existisse. */
    private function meu(Request $request, string $id)
    {
        return $request->user()->carros()->findOrFail($id);
    }

    private function dados(Request $request): array
    {
        return $request->validate([
            'marca' => ['required', 'string', 'max:50'],
            'modelo' => ['required', 'string', 'max:80'],
            'ano' => ['required', 'integer', 'between:1950,'.(date('Y') + 1)],
            'quilometragem' => ['required', 'integer', 'between:0,2000000'],
        ]);
    }
}

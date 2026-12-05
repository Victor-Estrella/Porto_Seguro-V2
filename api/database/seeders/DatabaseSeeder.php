<?php

namespace Database\Seeders;

use App\Models\Avaliacao;
use App\Models\Oficina;
use App\Models\Peca;
use App\Models\User;
use App\Services\Diagnosticador;
use Illuminate\Database\Seeder;

/** Dados de demonstração, todos fictícios. */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::firstOrCreate(['email' => 'demo@descomplica.test'], ['name' => 'Conta Demo', 'password' => 'demo-auto-123']);
        if ($user->carros()->exists()) {
            return;
        }

        $carro = $user->carros()->create(['marca' => 'Volkswagen', 'modelo' => 'Gol 1.0', 'ano' => 2018, 'quilometragem' => 68000]);
        $user->carros()->create(['marca' => 'Chevrolet', 'modelo' => 'Onix LT', 'ano' => 2021, 'quilometragem' => 31000]);
        $relato = 'Ouço um chiado quando piso no freio';
        $carro->diagnosticos()->create(['descricao' => $relato] + Diagnosticador::analisar($relato));

        foreach ([['Pastilha de Freio', 120], ['Pastilha de Freio', 165], ['Pastilha de Freio', 143], ['Bateria 60Ah', 420], ['Bateria 60Ah', 489], ['Filtro de Óleo', 28], ['Filtro de Óleo', 41], ['Amortecedor Dianteiro', 310]] as [$nome, $preco]) {
            $peca = new Peca(compact('nome', 'preco'));
            $peca->user_id = $user->id;
            $peca->save();
        }

        foreach ([
            ['Oficina Central', 'Rua das Palmeiras, 120 - Centro, São Paulo', '(11) 0000-1001', 'Mecânica geral'],
            ['Freios & Cia', 'Av. dos Ipês, 845 - Vila Mariana, São Paulo', '(11) 0000-1002', 'Freios e suspensão'],
            ['Auto Elétrica Faísca', 'Rua do Farol, 57 - Tatuapé, São Paulo', '(11) 0000-1003', 'Elétrica e baterias'],
            ['Pneus Rota Sul', 'Estrada Velha, 2300 - Santo Amaro, São Paulo', '(11) 0000-1004', 'Pneus e alinhamento'],
        ] as [$nome, $endereco, $telefone, $especialidade]) {
            Oficina::create(compact('nome', 'endereco', 'telefone', 'especialidade'));
        }

        foreach ([
            ['Camila', 'Descrevi o barulho e já soube que era o freio antes de ir à oficina.', 5],
            ['Diego', 'A estimativa de preço me ajudou a comparar orçamentos.', 4],
            ['Larissa', 'Guardar o histórico dos dois carros em um lugar só é ótimo.', 5],
        ] as [$nome, $mensagem, $nota]) {
            Avaliacao::create(compact('nome', 'mensagem', 'nota'));
        }
    }
}

<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DescomplicaTest extends TestCase
{
    use RefreshDatabase;

    private array $carro = ['marca' => 'VW', 'modelo' => 'Gol', 'ano' => 2018, 'quilometragem' => 1000];

    public function test_cadastro_e_login(): void
    {
        $conta = ['name' => 'Teste', 'email' => 't@descomplica.test', 'password' => 'senha-de-teste'];
        $this->postJson('/api/register', $conta)->assertCreated()->assertJsonStructure(['token'])->assertJsonMissingPath('user.password');
        $this->postJson('/api/login', $conta)->assertOk();
        $this->postJson('/api/login', ['email' => $conta['email'], 'password' => 'errada'])->assertUnprocessable();
    }

    public function test_rotas_protegidas_exigem_token(): void
    {
        $this->getJson('/api/carros')->assertUnauthorized();
        $this->getJson('/api/pecas')->assertUnauthorized();
    }

    public function test_usuario_nao_acessa_carro_alheio(): void
    {
        $alheio = User::factory()->create()->carros()->create($this->carro);
        Sanctum::actingAs(User::factory()->create());

        $this->getJson("/api/carros/{$alheio->id}")->assertNotFound();
        $this->deleteJson("/api/carros/{$alheio->id}")->assertNotFound();
        $this->postJson("/api/carros/{$alheio->id}/diagnosticos", ['descricao' => 'x'])->assertNotFound();
    }

    public function test_diagnostico_reconhece_sintomas(): void
    {
        $this->postJson('/api/diagnosticar', ['descricao' => 'Está saindo FUMAÇA do capô'])->assertOk()
            ->assertJsonPath('area', 'arrefecimento')->assertJsonPath('urgencia', 'alta');
        $this->postJson('/api/diagnosticar', ['descricao' => 'o carro não liga de manhã'])->assertJsonPath('area', 'eletrica');
        $this->postJson('/api/diagnosticar', ['descricao' => 'está estranho', 'area' => 'pneus'])->assertJsonPath('area', 'pneus');
        $this->postJson('/api/diagnosticar', ['descricao' => 'azul'])->assertJsonPath('area', null)->assertJsonPath('preco_max', 0);
    }

    public function test_diagnostico_salvo_e_media_de_pecas(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $id = $this->postJson('/api/carros', $this->carro)->assertCreated()->json('id');
        $this->postJson("/api/carros/$id/diagnosticos", ['descricao' => 'barulho ao frear'])->assertCreated();
        $this->getJson("/api/carros/$id")->assertJsonPath('diagnosticos.0.area', 'freios');

        $this->postJson('/api/pecas', ['nome' => 'vela', 'preco' => 10])->assertCreated();
        $this->postJson('/api/pecas', ['nome' => 'Vela', 'preco' => 20])->assertCreated();
        $this->getJson('/api/pecas')->assertJsonPath('0.informes', 2)->assertJsonPath('0.media', 15);
    }
}

<?php

namespace App\Services;

use Illuminate\Support\Str;

/**
 * Diagnóstico preliminar por regras: compara o relato com sintomas conhecidos.
 * As faixas de preço são ilustrativas, não são orçamento.
 */
class Diagnosticador
{
    public const AREAS = ['motor', 'arrefecimento', 'freios', 'pneus', 'eletrica', 'escapamento'];

    // palavras sem acento; cada uma vale como "começo de palavra"
    private const REGRAS = [
        [
            'area' => 'arrefecimento', 'palavras' => ['superaquec', 'esquent', 'temperatura', 'vapor', 'fumaca', 'radiador', 'fervendo', 'ferveu'],
            'titulo' => 'Possível superaquecimento', 'urgencia' => 'alta', 'preco' => [150, 1200],
            'causas' => ['Nível baixo de líquido de arrefecimento', 'Ventoinha ou válvula termostática com falha', 'Vazamento no radiador ou nas mangueiras'],
            'orientacao' => 'Pare em local seguro, desligue o motor e não abra o reservatório quente. Chame o guincho se a temperatura não baixar.',
        ],
        [
            'area' => 'freios', 'palavras' => ['freio', 'frear', 'freando', 'freia', 'pedal', 'chiado ao', 'guincho ao'],
            'titulo' => 'Desgaste ou falha no sistema de freios', 'urgencia' => 'alta', 'preco' => [180, 900],
            'causas' => ['Pastilhas ou lonas gastas', 'Discos empenados', 'Fluido de freio baixo ou vencido'],
            'orientacao' => 'Evite rodar. Se o pedal estiver mole ou indo ao fundo, não dirija o carro.',
        ],
        [
            'area' => 'pneus', 'palavras' => ['pneu', 'roda', 'volante', 'vibra', 'trepida', 'puxando', 'puxa para', 'suspensao', 'buraco'],
            'titulo' => 'Pneus, alinhamento ou suspensão', 'urgencia' => 'media', 'preco' => [90, 800],
            'causas' => ['Calibragem incorreta ou pneu gasto', 'Falta de alinhamento e balanceamento', 'Amortecedor ou bucha com folga'],
            'orientacao' => 'Confira a calibragem e o desgaste dos pneus e agende uma revisão nos próximos dias.',
        ],
        [
            'area' => 'eletrica', 'palavras' => ['bateria', 'nao liga', 'nao pega', 'partida', 'farol', 'lanterna', 'luz', 'painel', 'eletric', 'fusivel'],
            'titulo' => 'Falha elétrica ou de partida', 'urgencia' => 'media', 'preco' => [50, 700],
            'causas' => ['Bateria fraca ou terminais oxidados', 'Alternador ou motor de arranque com defeito', 'Fusível ou lâmpada queimada'],
            'orientacao' => 'Não insista na partida várias vezes seguidas. Peça o teste de bateria e alternador.',
        ],
        [
            'area' => 'escapamento', 'palavras' => ['escapamento', 'escape', 'ronco', 'barulho alto', 'cheiro', 'catalisador', 'silenciador'],
            'titulo' => 'Problema no escapamento', 'urgencia' => 'media', 'preco' => [120, 1500],
            'causas' => ['Furo ou junta danificada', 'Silenciador solto', 'Catalisador entupido'],
            'orientacao' => 'Se sentir cheiro de gás dentro do carro, abra os vidros e procure uma oficina imediatamente.',
        ],
        [
            'area' => 'motor', 'palavras' => ['motor', 'falhando', 'engasg', 'morre', 'apaga', 'perde forca', 'sem forca', 'oleo', 'consumo', 'barulho no motor', 'batendo'],
            'titulo' => 'Falha no motor', 'urgencia' => 'media', 'preco' => [150, 2500],
            'causas' => ['Velas, bobinas ou bicos com defeito', 'Filtros ou combustível ruins', 'Nível ou qualidade do óleo'],
            'orientacao' => 'Verifique o óleo com o motor frio. Se acender a luz de óleo, desligue e não rode.',
        ],
    ];

    public static function analisar(string $descricao, ?string $area = null): array
    {
        $texto = ' '.preg_replace('/[^a-z0-9]+/', ' ', strtolower(Str::ascii($descricao))).' ';

        $melhor = null;
        $pontos = 0;
        foreach (self::REGRAS as $regra) {
            $p = count(array_filter($regra['palavras'], fn ($palavra) => str_contains($texto, ' '.$palavra)));
            // a parte do carro escolhida desempata e vale mesmo sem palavra reconhecida
            $p += $regra['area'] === $area ? 1.5 : 0;
            if ($p > $pontos) {
                [$melhor, $pontos] = [$regra, $p];
            }
        }

        if (! $melhor) {
            return [
                'area' => null, 'titulo' => 'Não deu para identificar pelo relato', 'urgencia' => 'media',
                'causas' => ['O relato não bate com os sintomas conhecidos'], 'preco_min' => 0, 'preco_max' => 0,
                'orientacao' => 'Descreva o barulho, a fumaça, a luz no painel ou quando o problema acontece, ou escolha a parte do carro.',
            ];
        }

        return [
            'area' => $melhor['area'], 'titulo' => $melhor['titulo'], 'urgencia' => $melhor['urgencia'],
            'causas' => $melhor['causas'], 'preco_min' => $melhor['preco'][0], 'preco_max' => $melhor['preco'][1],
            'orientacao' => $melhor['orientacao'],
        ];
    }
}

# Descomplica Auto v2

Versão melhorada do projeto acadêmico **Descomplica Auto**, feito na FIAP para o Challenge da Porto Seguro.
O motorista descreve o problema do carro e recebe um diagnóstico preliminar: causas prováveis, urgência,
uma faixa de preço ilustrativa e o que fazer agora.

> Projeto acadêmico, sem vínculo oficial com seguradoras. Os diagnósticos são preliminares e não substituem um mecânico.
> Oficinas, preços e avaliações do seed são fictícios.

## O que mudou em relação à v1

- Front em **React + Vite + Tailwind**, no lugar do Next.js.
- API em **Laravel + SQLite**, no lugar do Java com banco Oracle.
- Diagnóstico próprio por regras (sem depender do Watson), testado na API.
- Login de verdade com token: cada pessoa só vê os próprios carros.
- Página inicial com um **carro 3D clicável** (Three.js), modelado no Blender por script.

## Rodando

Precisa de PHP 8.3+, Composer e Node 20+.

```bash
cd api
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve --port=8001
```

```bash
cd web
npm install
npm run dev   # http://localhost:5181
```

Conta de demonstração: `demo@descomplica.test`, senha no `api/database/seeders/DatabaseSeeder.php`.

Testes da API: `php artisan test`.

## Modelo 3D

`modelos/carro.py` gera `web/public/models/carro.glb`:

```bash
blender -b --factory-startup -P modelos/carro.py
```

Cada peça clicável tem o nome começando pela parte do carro (`motor_`, `freios_`, `pneus_`, ...),
que a página usa para saber o que foi clicado.

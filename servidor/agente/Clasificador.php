<?php
/**
 * CLASIFICADOR (aprendizaje automático, Bayes ingenuo)
 * Aprende de frases de ejemplo y calcula la probabilidad de cada intención.
 */
declare(strict_types=1);

class Clasificador
{
    /** Cuántas veces aparece cada palabra en cada intención */
    private array $conteo = [];
    private array $totalPalabras = [];
    private array $totalFrases = [];
    private array $vocabulario = [];

    /** Aprende: recibe intención => lista de frases */
    public function entrenar(array $ejemplos): void
    {
        foreach ($ejemplos as $intencion => $frases) {
            $this->totalFrases[$intencion]   = count($frases);
            $this->totalPalabras[$intencion] = 0;
            foreach ($frases as $frase) {
                foreach (self::palabras($frase) as $p) {
                    $this->conteo[$intencion][$p] = ($this->conteo[$intencion][$p] ?? 0) + 1;
                    $this->totalPalabras[$intencion]++;
                    $this->vocabulario[$p] = true;
                }
            }
        }
    }

    /** Devuelve [intención más probable, confianza de 0 a 1, cuántas palabras conocía] */
    public function clasificar(string $texto): array
    {
        $palabras = array_values(array_filter(self::palabras($texto), fn($p) => isset($this->vocabulario[$p])));
        $frases   = array_sum($this->totalFrases);
        $tam      = count($this->vocabulario);
        $puntos   = [];

        foreach ($this->totalFrases as $intencion => $n) {
            // Regla de Bayes con logaritmos y suavizado de Laplace (+1)
            $puntos[$intencion] = log($n / $frases);
            foreach ($palabras as $p) {
                $veces = $this->conteo[$intencion][$p] ?? 0;
                $puntos[$intencion] += log(($veces + 1) / ($this->totalPalabras[$intencion] + $tam));
            }
        }

        // Convertir los puntos en probabilidades que suman 1
        $max  = max($puntos);
        $prob = array_map(fn($x) => exp($x - $max), $puntos);
        $suma = array_sum($prob);
        arsort($prob);
        $mejor = (string) array_key_first($prob);
        return [$mejor, $prob[$mejor] / $suma, count($palabras)];
    }

    /** Minúsculas, sin tildes ni signos */
    public static function normalizar(string $texto): string
    {
        $texto = mb_strtolower($texto, 'UTF-8');
        $texto = strtr($texto, ['á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u', 'ü' => 'u', 'ñ' => 'n']);
        return trim((string) preg_replace('/[^a-z0-9:]+/', ' ', $texto));
    }

    /** Separa en palabras y quita el plural, para que "empanadas" y "empanada" sean lo mismo */
    public static function palabras(string $texto): array
    {
        $lista = preg_split('/\s+/', self::normalizar($texto), -1, PREG_SPLIT_NO_EMPTY) ?: [];
        return array_map([self::class, 'raiz'], $lista);
    }

    public static function raiz(string $p): string
    {
        return strlen($p) > 4 && str_ends_with($p, 's') ? substr($p, 0, -1) : $p;
    }
}

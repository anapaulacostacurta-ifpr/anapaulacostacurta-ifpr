using UnityEngine;

public class Inimigo : MonoBehaviour
{
    [SerializeField] private float velocidade = 3f;
    [SerializeField] private Vector2 pontoA = new Vector2(-5f, 0f);
    [SerializeField] private Vector2 pontoB = new Vector2(5f, 0f);

    private Vector2 destino;

    // LACUNA 1: Declare os campos float tempoDecorrido e bool tempoTerminou.
    // Inicialize o contador em zero e deixe o movimento liberado no início.

    private void Start()
    {
        destino = pontoA;
    }

    private void Update()
    {
        // LACUNA 2: Antes de mover, verifique se a espera ainda não terminou.
        // Dentro desse bloco, some Time.deltaTime ao tempoDecorrido.
        // Ao atingir 2f segundos, marque tempoTerminou como verdadeiro.
        // Encerre este Update com return enquanto estiver no bloco de espera.

        Vector2 novaPosicao = Vector2.MoveTowards(
            transform.position, destino, velocidade * Time.deltaTime
        );
        Vector3 posicaoAtual = transform.position;
        transform.position = new Vector3(novaPosicao.x, novaPosicao.y, posicaoAtual.z);

        if (novaPosicao.Equals(destino))
        {
            destino = destino.Equals(pontoA) ? pontoB : pontoA;

            // LACUNA 3: Zere tempoDecorrido e indique que a nova espera
            // ainda não terminou. O próximo quadro iniciará a contagem.
        }
    }
}

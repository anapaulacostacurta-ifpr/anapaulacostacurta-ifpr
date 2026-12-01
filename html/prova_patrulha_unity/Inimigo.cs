using UnityEngine;

public class Inimigo : MonoBehaviour
{
    private float velocidade = 3f;
    private Vector2 pontoA = new Vector2(-5f, 0f);
    private Vector2 pontoB = new Vector2(5f, 0f);

    private Vector2 destino;

    // LACUNA 1: Declare os campos float tempoDecorrido e bool tempoTerminou.
  
    private void Start()
    {
        destino = pontoA;
    }

    private void Update()
    {
        // LACUNA 2: verifique se a espera ainda não terminou.
        //if (!tempoTerminou)
        {
            tempoDecorrido += Time.deltaTime;

            if (tempoDecorrido >= 2f)
            {
                // Lacuna 3: indique que a espera terminou.
      
            }

            return;
        }

        Vector2 novaPosicao = Vector2.MoveTowards(
            transform.position, destino, velocidade * Time.deltaTime
        );
        Vector3 posicaoAtual = transform.position;
        transform.position = new Vector3(novaPosicao.x, novaPosicao.y, posicaoAtual.z);

        if (novaPosicao.Equals(destino))
        {
            destino = destino.Equals(pontoA) ? pontoB : pontoA;

            // LACUNA 4: Zere tempoDecorrido e indique que a nova espera

        }
    }
}

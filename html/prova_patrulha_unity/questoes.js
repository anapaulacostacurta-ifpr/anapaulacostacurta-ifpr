export const grupos = [
  {
    arquivo: "Jogador.cs",
    trecho: `using System;
using TMPro;
using UnityEditor.Experimental.GraphView;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.SceneManagement;

public class Jogador : MonoBehaviour
{
    // -----------------------------
    // VARIÁVEIS DO JOGADOR
    // -----------------------------

    public int vidas = 3;    // Vida inicial do jogador
    public int pocao = 2;    // Quantidade de poções disponíveis
    public int pontos = 0;   // Pontuação (moedas coletadas)
    public TMP_Text uiText;

    public float velocidade = 5f;  // Velocidade de movimentação

    private Rigidbody2D rb;        // Componente responsável pelo movimento com física
    private Vector2 direcao;     // Direção do movimento

    // -----------------------------
    // INICIALIZAÇÃO
    // -----------------------------

    void Start()
    {
        // Pegamos o componente Rigidbody2D do próprio jogador
        rb = GetComponent<Rigidbody2D>();

        // Mostra no console o estado atual do jogador
        Debug.Log($"Pontos: {pontos} | Vidas: {vidas} | Poções: {pocao}");
        uiText.text = $"Pontos: {pontos} | Vidas: {vidas} | Poções: {pocao}";
    }

    // -----------------------------
    // ENTRADAS DO TECLADO
    // -----------------------------

    void Update()
    {
        float horizontal = 0f;
        float vertical = 0f;

        // Detecta as teclas pressionadas e armazena a direção desejada
        if (Keyboard.current.aKey.isPressed || Keyboard.current.leftArrowKey.isPressed)
            horizontal = -1f;
        else if (Keyboard.current.dKey.isPressed || Keyboard.current.rightArrowKey.isPressed)
            horizontal = 1f;

        if (Keyboard.current.wKey.isPressed || Keyboard.current.upArrowKey.isPressed)
            vertical = 1f;
        else if (Keyboard.current.sKey.isPressed || Keyboard.current.downArrowKey.isPressed)
            vertical = -1f;

        direcao = new Vector2(horizontal, vertical).normalized;

        uiText.text = $"Pontos: {pontos} | Vidas: {vidas} | Poções: {pocao}";
    }

    // -----------------------------
    // MOVIMENTO DO JOGADOR
    // -----------------------------

    void FixedUpdate()
    {
        // Move o jogador com base na direção e velocidade
        rb.MovePosition(rb.position + direcao * velocidade * Time.fixedDeltaTime);
    }

    // -----------------------------
    // COLISÕES COM OBJETOS DO JOGO
    // -----------------------------

    void OnTriggerEnter2D(Collider2D outro)
    {
        Debug.Log($"Você tocou em {outro.name} (tag: {outro.tag}).");

        if (outro.CompareTag("Inimigo"))
        {
            vidas--;
            Debug.Log("Você perdeu uma vida!");
        }
        else
        {
            // Lacuna 1: Obtenha a referência ao item a partir do outro collider.
            //Item item = outro.GetComponentInParent<Item>();

            if (item == null)
            {
                return;
            }

            // Lacuna 2: Chame o método Coletar do item, passando a referência ao jogador.
            //item.Coletar(this);
        }

        uiText.text = $"Pontos: {pontos} | Vidas: {vidas} | Poções: {pocao}";
    }
}`,
    destacar: ["Lacuna 1", "Lacuna 2"],
    orientacao: "Marque uma alternativa para cada lacuna. No Unity, substitua a linha comentada abaixo de cada lacuna pela opção que você marcou.",
    questoes: [
      ["jogadorItem1", "Qual linha encontra o componente Item no objeto do colisor outro ou em um de seus objetos-pai?",
        ["Item item = outro.GetComponent<Item>();",
         "Item item = GetComponentInParent<Item>();",
         "Item item = outro.GetComponentInParent<Item>();",
         "Item item = outro.GetComponentInChildren<Item>();",
         "Item item = GetComponent<Item>();"]],
      ["jogadorItem2", "Qual linha chama Coletar no item encontrado e passa o jogador que está executando este script?",
        ["item.Coletar(outro);",
         "item.Coletar(item);",
         "item.Coletar();",
         "item.Coletar(this);",
         "Coletar(this);"]]
    ]
  },
  {
    arquivo: "Inimigo.cs",
    iframe: "codigo-inimigo.html?v=2",
    orientacao: "Complete as quatro lacunas e salve o script antes de testar. Na Lacuna 2, substitua a linha comentada pelo if escolhido. As chaves e a contagem já estão no código.",
    questoes: [
      ["inimigo1", "Quais campos permitem começar andando, com o contador zerado?",
        ["private float tempoDecorrido = 0f;\nprivate bool tempoTerminou = false;",
         "private float tempoDecorrido = 2f;\nprivate bool tempoTerminou = true;",
         "private float tempoDecorrido = 1f;\nprivate bool tempoTerminou = true;",
         "private float tempoDecorrido = 0f;\nprivate bool tempoTerminou = true;",
         "private int tempoDecorrido = 0;\nprivate bool tempoTerminou = true;"]],
      ["inimigo2", "Qual condição executa o bloco de espera somente enquanto a pausa estiver em andamento?",
        ["if (tempoTerminou)", "if (!tempoTerminou)", "if (tempoDecorrido >= 2f)",
         "if (tempoDecorrido == 0f)", "if (tempoDecorrido < 0f)"]],
      ["inimigo3", "Qual linha indica que a espera terminou ao atingir 2 segundos?",
        ["tempoTerminou = false;", "tempoDecorrido = 0f;", "tempoTerminou = true;",
         "tempoDecorrido = 2f;", "tempoTerminou = !true;"]],
      ["inimigo4", "Quais atribuições iniciam uma nova pausa ao chegar ao destino?",
        ["tempoDecorrido = 2f;\ntempoTerminou = true;",
         "tempoDecorrido = 0f;\ntempoTerminou = true;",
         "tempoDecorrido = 1f;\ntempoTerminou = false;",
         "tempoDecorrido = 2f;\ntempoTerminou = false;",
         "tempoDecorrido = 0f;\ntempoTerminou = false;"]]
    ]
  },
  {
    arquivo: "Item.cs",
    destacar: ["Lacuna 1", "Lacuna 2"],
    trecho: "using UnityEngine;\n\npublic abstract class Item : MonoBehaviour\n{\n    protected void OnTriggerEnter2D(Collider2D outro)\n    {\n        // Lacuna 1: obtenha o jogador a partir do colisor outro.\n        if (jogador != null)\n        {\n            Coletar(jogador);\n        }\n    }\n\n    // Lacuna 2: declare o método abstrato Coletar para as subclasses.\n}",
    questoes: [
      ["item1", "Qual linha encontra o Jogador no objeto do colisor outro ou em um objeto-pai dele?",
        ["Jogador jogador = outro.GetComponent<Jogador>();",
         "Jogador jogador = GetComponentInParent<Jogador>();",
         "Jogador jogador = outro.GetComponentInChildren<Jogador>();",
         "Jogador jogador = outro.GetComponentInParent<Jogador>();",
          "Jogador jogador = GetComponent<Jogador>();"]],
      ["item2", "Qual declaração obriga as subclasses concretas a implementar Coletar e permite que o Jogador chame o método?",
        ["public void Coletar(Jogador jogador);",
         "public abstract void Coletar(Jogador jogador);",
         "protected abstract void Coletar(Jogador jogador);",
         "public abstract void Coletar(Item item);",
         "public abstract Jogador Coletar();"]]
    ]
  },
  {
    arquivo: "Moeda.cs",
    destacar: ["Lacuna 1"],
    trecho: "public class Moeda : Item\n{\n    public override void Coletar(Jogador jogador)\n    {\n        // Lacuna 1: aumente a pontuação do jogador.\n        Destroy(gameObject);\n    }\n}",
    questoes: [
      ["moeda1", "Qual linha soma um ponto ao jogador que coletou a moeda?",
        ["jogador.pocao++;", "jogador.pontos--;", "jogador.pontos++;", "jogador.vidas++;", "jogador.pontos = 1;"]]
    ]
  },
  {
    arquivo: "Pocao.cs",
    destacar: ["Lacuna 1"],
    trecho: "public class Pocao : Item\n{\n    public override void Coletar(Jogador jogador)\n    {\n        // Lacuna 1: aumente o contador de poções do jogador.\n    }\n}",
    questoes: [
      ["pocao1", "Qual linha soma uma poção ao jogador que tocou no item?",
        ["jogador.vidas++;", "jogador.pontos++;", "jogador.pocao--;", "jogador.pocao = 1;", "jogador.pocao++;"]]
    ]
  }
];

export const questoesInimigoAnteriores = [
      ["inimigo1", "Quais campos permitem começar andando, com o contador zerado?",
        ["private float tempoDecorrido = 0f;\nprivate bool tempoTerminou = false;",
         "private float tempoDecorrido = 2f;\nprivate bool tempoTerminou = true;",
         "private float tempoDecorrido = 1f;\nprivate bool tempoTerminou = true;",
         "private float tempoDecorrido = 0f;\nprivate bool tempoTerminou = true;",
         "private int tempoDecorrido = 0;\nprivate bool tempoTerminou = true;"]],
      ["inimigo2", "Qual bloco acumula o tempo enquanto o inimigo está parado e encerra a pausa a partir de 2 segundos?",
        ['if (!tempoTerminou)\n{\n    tempoDecorrido += Time.deltaTime;\n    if (tempoDecorrido >= 2f) tempoTerminou = true;\n    return;\n}',
         'if (!tempoTerminou)\n{\n    tempoDecorrido = Time.deltaTime;\n    if (tempoDecorrido >= 2f) tempoTerminou = true;\n    return;\n}',
         'if (tempoTerminou)\n{\n    tempoDecorrido += Time.deltaTime;\n    if (tempoDecorrido >= 2f) tempoTerminou = true;\n    return;\n}',
         'if (!tempoTerminou)\n{\n    tempoDecorrido += Time.deltaTime;\n    if (tempoDecorrido <= 2f) tempoTerminou = true;\n    return;\n}',
         'if (!tempoTerminou)\n{\n    tempoDecorrido += Time.deltaTime;\n    if (tempoDecorrido >= 2f) tempoTerminou = false;\n    return;\n}']],
      ["inimigo3", "Quais atribuições iniciam uma nova pausa ao chegar ao destino?",
        ["tempoDecorrido = 2f;\ntempoTerminou = true;",
         "tempoDecorrido = 0f;\ntempoTerminou = true;",
         "tempoDecorrido = 1f;\ntempoTerminou = false;",
         "tempoDecorrido = 2f;\ntempoTerminou = false;",
         "tempoDecorrido = 0f;\ntempoTerminou = false;"]]
    ];

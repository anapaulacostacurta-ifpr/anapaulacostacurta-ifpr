export const grupos = [
  {
    arquivo: "Jogador.cs",
    trecho: 'void OnTriggerEnter2D(Collider2D outro)\n{\n    if (outro.CompareTag("Inimigo"))\n    {\n        // Lacuna 1: retire uma vida.\n        Debug.Log("Você perdeu uma vida!");\n    }\n}',
    questoes: [
      ["jogador1", "Qual linha desconta exatamente uma vida?",
        ["vidas++;", "vidas--;", "pontos--;", "pocao--;", "vidas = 0;"]]
    ]
  },
  {
    arquivo: "Inimigo.cs",
    iframe: "codigo-inimigo.html",
    questoes: [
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
    ]
  },
  {
    arquivo: "Item.cs",
    trecho: "using UnityEngine;\n\npublic abstract class Item : MonoBehaviour\n{\n    protected void OnTriggerEnter2D(Collider2D outro)\n    {\n        // Lacuna 1: obtenha o jogador a partir do colisor outro.\n        if (jogador != null)\n        {\n            Coletar(jogador);\n        }\n    }\n\n    public abstract void Coletar(Jogador jogador);\n}",
    questoes: [
      ["item1", "Qual linha encontra o Jogador no objeto do colisor outro ou em um objeto-pai dele?",
        ["Jogador jogador = outro.GetComponent<Jogador>();",
         "Jogador jogador = GetComponentInParent<Jogador>();",
         "Jogador jogador = outro.GetComponentInChildren<Jogador>();",
         "Jogador jogador = outro.GetComponentInParent<Jogador>();",
         "Jogador jogador = GetComponent<Jogador>();"]]
    ]
  },
  {
    arquivo: "Moeda.cs",
    trecho: "public class Moeda : Item\n{\n    public override void Coletar(Jogador jogador)\n    {\n        // Lacuna 1: aumente a pontuação do jogador.\n        Destroy(gameObject);\n    }\n}",
    questoes: [
      ["moeda1", "Qual linha soma um ponto ao jogador que coletou a moeda?",
        ["jogador.pocao++;", "jogador.pontos--;", "jogador.pontos++;", "jogador.vidas++;", "jogador.pontos = 1;"]]
    ]
  },
  {
    arquivo: "Pocao.cs",
    trecho: "public class Pocao : Item\n{\n    public override void Coletar(Jogador jogador)\n    {\n        // Lacuna 1: aumente o contador de poções do jogador.\n    }\n}",
    questoes: [
      ["pocao1", "Qual linha soma uma poção ao jogador que tocou no item?",
        ["jogador.vidas++;", "jogador.pontos++;", "jogador.pocao--;", "jogador.pocao = 1;", "jogador.pocao++;"]]
    ]
  }
];

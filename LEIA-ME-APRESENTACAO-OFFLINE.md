# Control DS / Portal ETE — apresentação offline

Esta é uma cópia **separada** do Control DS / Portal ETE, preparada a partir dos arquivos originais do repositório. A branch oficial `main` não foi modificada.

## Como abrir na escola, sem internet

1. Antes de sair de casa, baixe a branch **apresentacao-offline** como arquivo ZIP.
2. Extraia **todos os arquivos** em uma mesma pasta no computador ou pendrive.
3. Dentro da pasta, abra **index.html** no Chrome ou Edge.
4. Entre usando:
   - **Usuário:** `apresentacao`
   - **Senha:** `ETECB2026`
5. Escolha o módulo **Control Ds** ou **Atestados** no Portal ETE.

Apenas salvar o `index.html` sozinho não é suficiente: mantenha os arquivos `.css`, `.js` e demais assets na mesma estrutura do ZIP.

## Dados e segurança

- Nenhum cadastro de aluno é incluído previamente. Pedidos, alunos, permissões, históricos e atestados começam vazios.
- O sistema **não se conecta** ao Supabase da escola nem lê os dados reais.
- Cadastros criados durante a apresentação são dados **locais**, neste navegador/computador.
- Para testar, use exclusivamente nomes inventados. Não digite dados pessoais reais.
- O login é uma **barreira de demonstração**, não autenticação segura: a senha faz parte do código executado localmente e não protege dados confidenciais.
- A senha usada aqui **não é** a senha do sistema oficial.
- No módulo administrativo, usuários e atividades são simulados; redefinir a senha de usuários reais não é possível offline.
- Sem o Supabase, recursos que exigem sincronização entre dispositivos, RPC/RLS do servidor e autenticação real não funcionam como no sistema online.

## Observações

- Os arquivos HTML/CSS e as telas originais foram mantidos; apenas o acesso, as integrações online e algumas operações administrativas foram adaptados.
- Esta versão é destinada exclusivamente a ensaios e apresentações.
- Para apagar os cadastros que você criou na apresentação, limpe os dados locais do site/navegador; isso não afeta a escola.
- Recomenda-se abrir o site pelo menos uma vez **com a internet desligada** no mesmo computador que será usado na apresentação.

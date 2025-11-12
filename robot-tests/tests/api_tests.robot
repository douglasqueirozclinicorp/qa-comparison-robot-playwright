*** Settings ***
Documentation     Testes de API REST - JSONPlaceholder
Library           RequestsLibrary
Library           Collections

*** Variables ***
${BASE_URL}       https://jsonplaceholder.typicode.com

*** Test Cases ***
GET Posts 1 - Validar Estrutura
    [Documentation]    Realiza requisição GET para obter um post específico e valida estrutura
    [Tags]    api    get
    
    # Criar sessão HTTP
    Create Session    jsonplaceholder    ${BASE_URL}
    
    # Realizar requisição GET
    ${response}    GET On Session    jsonplaceholder    /posts/1
    
    # Validar status code
    Status Should Be    200    ${response}
    
    # Validar estrutura JSON
    Should Not Be Empty    ${response.json()}
    Dictionary Should Contain Key    ${response.json()}    id
    Dictionary Should Contain Key    ${response.json()}    title
    Dictionary Should Contain Key    ${response.json()}    body
    Dictionary Should Contain Key    ${response.json()}    userId
    
    # Validar tipos de dados
    Should Be Equal As Numbers    ${response.json()}[id]    1
    Should Be Equal As Strings    ${response.json()}[userId]    1
    Should Not Be Empty    ${response.json()}[title]
    Should Not Be Empty    ${response.json()}[body]
    
    # Validar conteúdo específico
    Should Contain    ${response.json()}[title]    sunt
    Log    Post ID: ${response.json()}[id]
    Log    Post Title: ${response.json()}[title]

POST Posts - Criar Novo Post
    [Documentation]    Cria um novo post via API e valida resposta
    [Tags]    api    post
    
    # Criar sessão HTTP
    Create Session    jsonplaceholder    ${BASE_URL}
    
    # Preparar dados do novo post
    ${headers}    Create Dictionary    Content-Type=application/json
    ${body}    Create Dictionary
    ...    title=Test Post from Robot Framework
    ...    body=This is a test post created by Robot Framework automation
    ...    userId=1
    
    # Realizar requisição POST
    ${response}    POST On Session    jsonplaceholder    /posts
    ...    json=${body}
    ...    headers=${headers}
    
    # Validar status code (JSONPlaceholder retorna 201 para POST)
    Status Should Be    201    ${response}
    
    # Validar estrutura da resposta
    Should Not Be Empty    ${response.json()}
    Dictionary Should Contain Key    ${response.json()}    id
    Dictionary Should Contain Key    ${response.json()}    title
    Dictionary Should Contain Key    ${response.json()}    body
    Dictionary Should Contain Key    ${response.json()}    userId
    
    # Validar dados retornados
    Should Be Equal As Strings    ${response.json()}[title]    Test Post from Robot Framework
    Should Be Equal As Strings    ${response.json()}[body]    This is a test post created by Robot Framework automation
    Should Be Equal As Numbers    ${response.json()}[userId]    1
    
    # Validar que ID foi gerado (deve ser maior que 0)
    ${post_id}    Get From Dictionary    ${response.json()}    id
    Should Be True    ${post_id} > 0
    
    Log    Created Post ID: ${post_id}
    Log    Post Title: ${response.json()}[title]


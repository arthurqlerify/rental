Feature: Create Work Order

  Scenario: Given a renovation case with a selected plan, When the ConstrDept creates a work order without a renovation case, a turnover or an apartment, Then each request is refused and no Work Order Created is recorded.
    Given a renovation case with a selected plan
    When the ConstrDept creates a work order without a renovation case, a turnover or an apartment
    Then each request is refused and no Work Order Created is recorded

  Scenario: Given a renovation case with a selected plan, When the ConstrDept creates a work order with a renovation case, turnover or apartment id that is not text, Then each request is refused and no Work Order Created is recorded.
    Given a renovation case with a selected plan
    When the ConstrDept creates a work order with a renovation case, turnover or apartment id that is not text
    Then each request is refused and no Work Order Created is recorded

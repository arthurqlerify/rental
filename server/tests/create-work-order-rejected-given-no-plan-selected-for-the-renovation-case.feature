Feature: Create Work Order

  Scenario: Given a renovation case whose estimate was requested but no plan selected yet, When the ConstrDept creates a work order for it, Then the request is refused and no Work Order Created is recorded.
    Given a renovation case whose estimate was requested but no plan selected yet
    When the ConstrDept creates a work order for it
    Then the request is refused and no Work Order Created is recorded

  Scenario: Given renovation cases whose plan was selected with an empty level, a level of only spaces or the level none, When the ConstrDept creates a work order for each, Then each request is refused and no Work Order Created is recorded.
    Given renovation cases whose plan was selected with an empty level, a level of only spaces or the level none
    When the ConstrDept creates a work order for each
    Then each request is refused and no Work Order Created is recorded

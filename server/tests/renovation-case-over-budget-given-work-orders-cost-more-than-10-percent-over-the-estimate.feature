Feature: Renovation Case Budget

  Scenario: Given renovation cases whose work orders cost exactly 10% over the estimate and more than 10% over it, When the PropertyMgr views the renovation cases, Then only the cases more than 10% over the estimate are marked as over budget.
    Given renovation cases whose work orders cost exactly 10% over the estimate and more than 10% over it
    When the PropertyMgr views the renovation cases
    Then only the cases more than 10% over the estimate are marked as over budget

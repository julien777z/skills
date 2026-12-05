# Data Contracts

What a requiredness change owes stored rows is `pre-production`'s Retained Data.

- **Fields and columns are required by default**; nullable only for a genuine supported domain
  state.
- **An absent value on a read path is a schema question.** Establish whether the domain requires it,
  and represent legitimate absence at the operation that can return it. Give "present entity" and "no
  entity" distinct shapes, so a present entity requires its identity. When domain and column both
  require a field, align wire and model with the column; when the domain requires it and the column
  allows absence, fix the column too. A shared shape causing an impossible branch follows
  `pre-production`'s Target Contract.
- **A partial update expresses intent through its existing field presence or field mask.** Apply
  the selected fields and leave the rest alone; an explicit clear uses the contract's own
  representation. A separate control is only for a distinct operation the update can't express.
